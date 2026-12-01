# Google Analytics Prediction Events

FastAPI read service for the administrator prediction dashboard. It reads prediction records from PostgreSQL, evaluation documents from Elasticsearch, and consumes Kafka events into a searchable dashboard event index.

## Responsibilities

- Reads prediction history and model counts from PostgreSQL.
- Reads training evaluations from Elasticsearch index `prediction_model_evaluations`.
- Consumes Kafka topics `prediction-events` and `evaluation-events`.
- Indexes dashboard events in `prediction_dashboard_events`.
- Aggregates the sources into admin dashboard endpoints.
- Validates Keycloak bearer tokens and requires the ADMIN role for dashboard APIs.

## Technology

Python, FastAPI, Uvicorn, Elasticsearch client, kafka-python, psycopg2 and PyJWT.

## Local setup (PowerShell)

```powershell
cd google-analytics-prediction-events
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:KAFKA_BOOTSTRAP_SERVERS = "localhost:9099"
$env:ELASTICSEARCH_URL = "http://localhost:9290"
$env:POSTGRES_HOST = "localhost"
$env:POSTGRES_PORT = "5540"
$env:KEYCLOAK_ISSUER = "http://localhost:8280/realms/google-analytics"
uvicorn app.main:app --reload --port 8020
```

Set PostgreSQL credentials and any non-default topic/index names through environment variables. The service defaults to database `analyticsforgoogle`, event index `prediction_dashboard_events` and evaluation index `prediction_model_evaluations`.

## Docker Compose

From the repository root:

```powershell
docker compose -f docker-compose.yml -f google-analytics-prediction-events/compose.yml up -d --build prediction-events
```

Container port: 8020. The overlay connects to PostgreSQL, Kafka and Elasticsearch on the shared `backend` network.

## API

All dashboard data routes require an ADMIN bearer token:

- `GET /health`
- `GET /api/dashboard/summary`
- `GET /api/dashboard/recent?limit=20`
- `GET /api/dashboard/predictions?task=all&limit=50`
- `GET /api/dashboard/evaluations?task=all&limit=50`

Task values are `all`, `regression` and `classification`.

## Event flow

The prediction API writes canonical prediction/evaluation records and publishes events. This service consumes events and indexes them for the dashboard. Kafka delivery is at-least-once; event document IDs are used to make indexing idempotent.

## Tests

```powershell
python -m pytest -q
```
