import pandas as pd

from analysis.ratings_by_category import RatingsByCategoryAnalysis
from analysis.free_vs_paid import FreeVsPaidAnalysis


def test_ratings_prepare_data_normalizes_categories_and_numeric_columns():
    source = pd.DataFrame([
        {"category": " Tools ", "app_count": "10", "rated_app_count": "8",
         "average_rating": "4.5", "minimum_rating": "2", "maximum_rating": "5"},
        {"category": " ", "app_count": "2", "rated_app_count": "0",
         "average_rating": None, "minimum_rating": None, "maximum_rating": None},
    ])
    result = RatingsByCategoryAnalysis._prepare_data(source)
    assert len(result) == 1
    assert result.iloc[0]["category"] == "Tools"
    assert result.iloc[0]["app_count"] == 10
    assert result.iloc[0]["average_rating"] == 4.5


def test_free_paid_prepare_data_keeps_only_supported_types():
    source = pd.DataFrame([
        {"type": " free ", "app_count": "7", "average_rating": "4.2",
         "average_reviews": "10", "total_reviews": "70", "average_price": "0",
         "minimum_price": "0", "maximum_price": "0"},
        {"type": "PAID", "app_count": "3", "average_rating": None,
         "average_reviews": "5", "total_reviews": "15", "average_price": "2",
         "minimum_price": "1", "maximum_price": "3"},
        {"type": "TRIAL", "app_count": "1", "average_rating": "4",
         "average_reviews": "1", "total_reviews": "1", "average_price": "0",
         "minimum_price": "0", "maximum_price": "0"},
    ])
    result = FreeVsPaidAnalysis._prepare_data(source)
    assert result["type"].tolist() == ["FREE", "PAID"]
    assert result["app_count"].tolist() == [7, 3]


def test_ratings_run_handles_empty_dataset(monkeypatch):
    monkeypatch.setattr(RatingsByCategoryAnalysis, "_load_data", lambda self: pd.DataFrame())
    result = RatingsByCategoryAnalysis().run()
    assert result["total_categories"] == 0
    assert result["total_rated_applications"] == 0
    assert result["overall_average_rating"] is None
    assert result["categories"] == []


def test_free_paid_run_calculates_percentages_without_database(monkeypatch):
    source = pd.DataFrame([
        {"type": "FREE", "app_count": 3, "average_rating": 4.2, "average_reviews": 10,
         "total_reviews": 30, "average_price": 0, "minimum_price": 0, "maximum_price": 0},
        {"type": "PAID", "app_count": 1, "average_rating": 4.8, "average_reviews": 5,
         "total_reviews": 5, "average_price": 2, "minimum_price": 2, "maximum_price": 2},
    ])
    monkeypatch.setattr(FreeVsPaidAnalysis, "_load_data", lambda self: source.copy())
    result = FreeVsPaidAnalysis().run()
    assert result["free_applications"] == 3
    assert result["paid_applications"] == 1
    assert result["free_percentage"] == 75.0
    assert result["paid_percentage"] == 25.0
