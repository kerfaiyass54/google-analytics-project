# Google Analytics Project

A multi-service Google Play Store analytics platform. The repository contains Spring Boot, FastAPI, Node.js and Angular applications, with PostgreSQL, Elasticsearch, Kafka and Keycloak as shared infrastructure.

## Repository services

| Directory | Technology | Local port | Responsibility |
|---|---|---:|---|
| `analytics-data-management` | Java 21, Spring Boot, JPA, Kafka | 8880 | Application dataset CRUD, import, statistics and app events |
| `google-analytics-eda` | Python, FastAPI, pandas | 8000 | Exploratory analyses, EDA history and exports |
| `google-analytics-prediction` | Python, FastAPI, scikit-learn | 8010 | Rating regression, install classification and model training |
| `google-analytics-prediction-events` | Python, FastAPI, Kafka | 8020 | Admin prediction dashboard read model and event ingestion |
| `notification-service` | Node.js, Express, KafkaJS | 8030 | Role-targeted notifications and read receipts |
| `identity-management-service` | Java 21, Spring Boot | 8040 | Keycloak profile synchronization and login-session history |
| `google-analytics-ui` | Angular 21 | 4200 | Web application |

Ports are the repository's documented local defaults; Docker Compose uses container service names and internal ports for service-to-service traffic.

## Shared infrastructure

The root `docker-compose.yml` defines PostgreSQL, pgAdmin, Keycloak, Zookeeper, Kafka, Elasticsearch and Kibana. It does not define the application services. Each service with a Compose file has a separate overlay.

Typical host ports are controlled by the root Compose environment file. Examples used by the application defaults include PostgreSQL 5540, Keycloak 8280, Kafka external listener 9099, Elasticsearch 9290 and Kibana 5601.

## Start infrastructure

From the repository root, configure the environment variables referenced by `docker-compose.yml`, then run:

```powershell
docker compose up -d
docker compose ps
```

## Start application services locally

Run each service in its own terminal and install its dependencies first. See the README in each service directory for exact commands and configuration.

- Spring Boot data management: `analytics-data-management`
- EDA API: `google-analytics-eda`
- Prediction API: `google-analytics-prediction`
- Prediction events API: `google-analytics-prediction-events`
- Notification API: `notification-service`
- Identity management: `identity-management-service`
- Angular UI: `google-analytics-ui`

## Start containerized application services

From the repository root, use the relevant Compose overlays:

```powershell
docker compose -f docker-compose.yml -f google-analytics-prediction/compose.yml up -d --build prediction
docker compose -f docker-compose.yml -f google-analytics-prediction-events/compose.yml up -d --build prediction-events
docker compose -f docker-compose.yml -f notification-service/compose.yml up -d --build notification-service
docker compose -f docker-compose.yml -f identity-management-service/compose.yml up -d --build identity-management-service
```

The EDA service and data-management service do not currently have their own Compose overlay in this repository. Run them locally unless you add and maintain a deployment definition.

## Authentication

Keycloak realm defaults to `google-analytics`. Protected APIs validate bearer tokens. Admin-only operations use the `ADMIN` role. Configure issuer, audience/client ID, JWKS endpoints and client roles consistently between Keycloak and each service.

Never commit real credentials. Use local environment files and deployment secrets; keep `.env.example` files free of secrets.

## API documentation and health checks

FastAPI services expose Swagger UI at `/docs` and health at `/health`. Spring Boot services expose their configured application endpoints; the identity service exposes `/api/health`. Notification service exposes `/health`.

## Testing

See [TESTING.md](TESTING.md) for per-service unit-test frameworks and commands.
