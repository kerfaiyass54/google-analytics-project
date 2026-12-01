import math
import pytest

from app.ml.install_bucket import install_bucket
from app.ml.validate_rating import validate_rating


@pytest.mark.parametrize("value", [-1, 0, 999, 1000, 9999, 10000, 99999, 100000,
                                  999999, 1000000, 9999999, 10000000, 99999999, 100000000])
def test_install_bucket_boundaries(value):
    expected = (
        "<1K" if value < 1000 else
        "1K-<10K" if value < 10000 else
        "10K-<100K" if value < 100000 else
        "100K-<1M" if value < 1000000 else
        "1M-<10M" if value < 10000000 else
        "10M-<100M" if value < 100000000 else "100M+"
    )
    assert install_bucket(value) == expected


@pytest.mark.parametrize("value", [float("nan"), float("inf"), float("-inf")])
def test_validate_rating_rejects_non_finite_values(value):
    with pytest.raises(ValueError, match="non-finite"):
        validate_rating(value)


@pytest.mark.parametrize(("value", "expected"), [(-2.0, 0.0), (2.5, 2.5), (8.0, 5.0)])
def test_validate_rating_clamps_to_supported_range(value, expected):
    assert validate_rating(value) == expected
