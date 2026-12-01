from __future__ import annotations

import json
import logging
import os
from threading import Event, Thread

from kafka import KafkaConsumer
from kafka.errors import KafkaError

from cache.redis_cache import invalidate_eda_cache

logger = logging.getLogger(__name__)


class ApplicationEventConsumer:
    """Invalidates and warms aggregate EDA caches after app lifecycle events."""

    def __init__(self) -> None:
        self._stop = Event()
        self._thread: Thread | None = None

    def start(self) -> None:
        if self._thread and self._thread.is_alive():
            return
        self._stop.clear()
        self._thread = Thread(
            target=self._consume,
            name="application-event-consumer",
            daemon=True,
        )
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=8)

    def _consume(self) -> None:
        while not self._stop.is_set():
            consumer = None
            try:
                consumer = KafkaConsumer(
                    "application-events",
                    bootstrap_servers=os.getenv(
                        "KAFKA_BOOTSTRAP_SERVERS", "localhost:9099"
                    ).split(","),
                    group_id=os.getenv(
                        "EDA_CACHE_CONSUMER_GROUP", "google-analytics-eda-cache"
                    ),
                    auto_offset_reset="latest",
                    enable_auto_commit=True,
                    value_deserializer=lambda value: json.loads(value.decode("utf-8")),
                    consumer_timeout_ms=1000,
                )
                logger.info("Listening for application lifecycle events.")
                while not self._stop.is_set():
                    for message in consumer:
                        if self._stop.is_set():
                            break
                        event = message.value
                        event_type = str(event.get("eventType", "")).upper()
                        if event_type in {"APP_CREATED", "APP_UPDATED", "APP_DELETED"}:
                            logger.info(
                                "Received %s for application %s; refreshing EDA cache.",
                                event_type,
                                event.get("entityId"),
                            )
                            invalidate_eda_cache()
                            # Recalculate aggregate analyses immediately and warm Redis.
                            from services.eda_service import EdaAnalysisService
                            EdaAnalysisService().run()
            except (KafkaError, OSError, ValueError):
                if not self._stop.is_set():
                    logger.exception(
                        "Application event consumer failed; retrying in five seconds."
                    )
                    self._stop.wait(5)
            finally:
                if consumer is not None:
                    consumer.close()
