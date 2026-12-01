from __future__ import annotations

import json
import logging
import os
from collections.abc import Callable
from typing import TypeVar

import redis

logger = logging.getLogger(__name__)
T = TypeVar("T")

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
EDA_CACHE_TTL_SECONDS = max(1, int(os.getenv("EDA_CACHE_TTL_SECONDS", "300")))
CACHE_PREFIX = "google-play:eda:"

_client = redis.Redis.from_url(REDIS_URL, decode_responses=True)


def get_or_compute(key: str, compute: Callable[[], T], ttl: int = EDA_CACHE_TTL_SECONDS) -> T:
    cache_key = f"{CACHE_PREFIX}{key}"
    try:
        cached = _client.get(cache_key)
        if cached is not None:
            return json.loads(cached)
    except redis.RedisError:
        logger.warning("Redis read failed; computing EDA result without cache.", exc_info=True)

    result = compute()
    try:
        _client.setex(cache_key, ttl, json.dumps(result, default=str))
    except (redis.RedisError, TypeError):
        logger.warning("Redis write failed; returning computed EDA result.", exc_info=True)
    return result


def invalidate_eda_cache() -> None:
    try:
        keys = list(_client.scan_iter(match=f"{CACHE_PREFIX}*", count=200))
        if keys:
            _client.delete(*keys)
        logger.info("Invalidated %s cached EDA result(s).", len(keys))
    except redis.RedisError:
        logger.warning("Redis invalidation failed.", exc_info=True)


def check_redis_connection() -> bool:
    try:
        return bool(_client.ping())
    except redis.RedisError:
        logger.warning("Redis is unavailable; EDA will run without caching.", exc_info=True)
        return False
