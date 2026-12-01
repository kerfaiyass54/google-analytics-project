# Notification Service

Node.js, Express, KafkaJS and PostgreSQL service for role-targeted application notifications.

## Responsibilities

- Creates the configured notifications database and notification/read-receipt tables.
- Consumes Kafka application, EDA, evaluation and model events.
- Maps supported events to ADMIN or USER recipients.
- Exposes authenticated notification history, unread counts and read actions.
- Stores read receipts per Keycloak user so one user's read action does not mark a notification as read for everyone.
- Ignores duplicate deliveries using the event/recipient uniqueness constraint.

## Technology

Node.js (ES modules), Express, KafkaJS, PostgreSQL client (`pg`), jose and dotenv.

## Local setup

```powershell
cd notification-service
Copy-Item .env.example .env
npm install
npm run dev
```

Configure `.env` with PostgreSQL, Kafka and Keycloak settings. Defaults are HTTP port 8030, PostgreSQL host port 5540, Kafka external listener 9099 and Keycloak issuer at port 8280.

Run without file watching:

```powershell
npm start
```

## Docker Compose

From the repository root:

```powershell
docker compose -f docker-compose.yml -f notification-service/compose.yml up -d --build notification-service
```

The service is exposed on port 8030 and uses internal Docker service addresses for PostgreSQL and Kafka.

## API

All routes except health require a valid Keycloak bearer token:

- `GET /health`
- `GET /api/notifications?limit=20`
- `GET /api/notifications?unread=true`
- `GET /api/notifications/unread-count`
- `PATCH /api/notifications/:id/read`
- `PATCH /api/notifications/read-all`

The recipient subject and role are derived from the verified token.

## Kafka event contract

Events may include `eventId`, `eventType`, `occurredAt`, `entityType`, `entityId`, `entityName` and `payload`.

Supported event types: `APP_CREATED`, `APP_UPDATED`, `APP_DELETED`, `EDA_CREATED`, `MODEL_PUBLISHED`, `MODEL_DELETED`.

Default topics: `application-events`, `eda-events`, `evaluation-events`, `model-events`.

## Tests

```powershell
npm test
```

Unit tests use Node's built-in test runner and are stored in `tests/`.
