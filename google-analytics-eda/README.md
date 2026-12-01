# Google Analytics EDA API

FastAPI service that calculates, stores, searches and exports exploratory data analyses for the Google Play dataset.

## Responsibilities

- Runs ratings-by-category, free-versus-paid, install-distribution and review-count analyses.
- Reads the Google Play dataset from PostgreSQL using SQLAlchemy.
- Stores EDA history and export metadata in Elasticsearch.
- Provides paginated EDA history, filtering and per-record retrieval.
- Exports EDA results to Excel and chart ZIP archives.
- Validates Keycloak bearer tokens and restricts EDA deletion to administrators.
- Publishes EDA lifecycle events through its notification event publisher.

## Technology

Python, FastAPI, Uvicorn, Pydantic Settings, pandas, NumPy, SQLAlchemy, PostgreSQL, Elasticsearch, PyJWT, Matplotlib, ReportLab, openpyxl and kafka-python.

Install dependencies:

```powershell
cd google-analytics-eda
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

## Configuration

Settings are loaded by `config.py` from environment variables and `application.yml`. Important variables:

| Variable | Default |
|---|---|
| `APP_NAME` | Google Play Analytics API |
| `APP_VERSION` | 1.0.0 |
| `APP_HOST` / `APP_PORT` | 0.0.0.0 / 8000 |
| `POSTGRES_HOST` / `POSTGRES_PORT` | localhost / 5540 |
| `POSTGRES_DB` | analyticsforgoogle |
| `ELASTICSEARCH_URL` | http://localhost:9290 |
| `ELASTICSEARCH_EDA_ANALYSIS_INDEX` | eda_analyses |
| `ELASTICSEARCH_EDA_EXPORTS_INDEX` | eda_exports |
| `KEYCLOAK_ISSUER` | value in application.yml |

Set database credentials, Elasticsearch credentials if enabled, and Keycloak values in the local environment. The repository does not currently contain an EDA-specific Docker Compose overlay.

## Run

```powershell
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- Health: `http://localhost:8000/health`

The application lifespan checks Elasticsearch connectivity and initializes required indices before serving requests.

## API groups

The EDA router is mounted under `/api/eda`. It includes analysis endpoints, EDA creation/history/retrieval/deletion, and export endpoints. See `api/eda_controller.py` and `api/eda_export_controller.py` for the exact route contract.

## Tests

```powershell
python -m pytest -q
```

Tests are located in `tests/`.
