# Google Play Prediction Service

Independent FastAPI service for Google Play app rating regression and install-bucket classification.

## Responsibilities

- Reads training records from the existing PostgreSQL `google_play_apps` table.
- Creates the configured PostgreSQL database if it does not exist; the configured PostgreSQL account must have CREATEDB permission.
- Creates prediction and model-registry tables.
- Associates prediction history with the authenticated Keycloak subject.
- Stores model evaluation reports in Elasticsearch.
- Publishes prediction and evaluation events to Kafka.
- Persists trained model pipelines as joblib artifacts.

## Technology

Python, FastAPI, Uvicorn, Pydantic Settings, SQLAlchemy, PostgreSQL, pandas, NumPy, scikit-learn, joblib, Elasticsearch, Kafka and PyJWT.

## Local setup (PowerShell)

```powershell
cd google-analytics-prediction
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` for your local PostgreSQL, Elasticsearch, Kafka and Keycloak configuration, then run:

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8010
```

Default host ports are PostgreSQL 5540, Elasticsearch 9290, Kafka external listener 9099 and Keycloak 8280. These are local-host defaults; inside Docker the Compose overlay uses service DNS names and internal ports.

## Docker Compose

From the repository root:

```powershell
docker compose -f docker-compose.yml -f google-analytics-prediction/compose.yml up -d --build prediction
```

The container listens on port 8010 and persists model artifacts in the `prediction_artifacts` volume.

## API

- `GET /health`
- `GET /api/v1/predictions/metadata`
- `POST /api/v1/predictions/rating`
- `POST /api/v1/predictions/installs`
- `GET /api/v1/predictions/mine?task=all|regression|classification`
- `GET /api/v1/predictions/{prediction_id}`
- `GET /api/v1/models` (ADMIN)
- `POST /api/v1/training/{task}` (ADMIN)
- `POST /api/v1/models/{model_id}/activate` (ADMIN)
- `GET /api/v1/evaluations/{task}` (ADMIN)

All prediction endpoints require a Keycloak bearer token. Training, model listing, activation and evaluation require ADMIN. Models are not activated automatically after training.

## Storage

PostgreSQL is the source of truth for prediction records and the model registry. Elasticsearch index `prediction_model_evaluations` stores evaluation results. Kafka topics default to `prediction-events` and `evaluation-events`.

## Tests

```powershell
python -m pytest -q
```
