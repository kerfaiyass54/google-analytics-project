from unittest.mock import Mock

from app.services.dashboard_service import DashboardService


def test_summary_combines_database_counts_and_elasticsearch_aggregations():
    predictions = Mock()
    predictions.counts.return_value = {
        "regression_predictions": 4,
        "classification_predictions": 3,
        "registered_models": 5,
        "active_models": 2,
    }
    evaluations = Mock()
    evaluations.counts.return_value = {"total": 6, "regression": 4, "classification": 2}
    events = Mock()
    events.indices.exists.return_value = True
    events.search.return_value = {"aggregations": {
        "tasks": {"buckets": [{"key": "regression", "doc_count": 4}]},
        "daily": {"buckets": [{"key_as_string": "2026-01-01", "doc_count": 3}]},
        "apps": {"unique": {"value": 7}},
    }}

    result = DashboardService(predictions, evaluations, events, "prediction-events").summary()

    assert result["predictions"] == 7
    assert result["regression_predictions"] == 4
    assert result["classification_predictions"] == 3
    assert result["evaluations"] == 6
    assert result["unique_apps"] == 7
    events.search.assert_called_once()


def test_summary_returns_empty_event_aggregations_when_index_is_missing():
    predictions = Mock()
    predictions.counts.return_value = {}
    evaluations = Mock()
    evaluations.counts.return_value = {"total": 0, "regression": 0, "classification": 0}
    events = Mock()
    events.indices.exists.return_value = False

    result = DashboardService(predictions, evaluations, events, "missing-index").summary()

    assert result["predictions"] == 0
    assert result["unique_apps"] == 0
    assert result["tasks"] == []
    events.search.assert_not_called()


def test_recent_events_clamps_limit_and_returns_sources():
    predictions = Mock()
    evaluations = Mock()
    events = Mock()
    events.indices.exists.return_value = True
    events.search.return_value = {"hits": {"hits": [{"_source": {"event_type": "prediction"}}]}}

    result = DashboardService(predictions, evaluations, events, "events").recent_events(500)

    assert result == [{"event_type": "prediction"}]
    assert events.search.call_args.kwargs["size"] == 100


def test_recent_events_returns_empty_when_index_does_not_exist():
    events = Mock()
    events.indices.exists.return_value = False
    service = DashboardService(Mock(), Mock(), events, "missing")

    assert service.recent_events() == []
    events.search.assert_not_called()
