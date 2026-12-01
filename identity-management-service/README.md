# Identity Management Service

Spring Boot service that mirrors selected Keycloak user and login-session information into its own PostgreSQL tables and routes profile changes through Keycloak's supported APIs.

## Important database boundary

This service does not access Keycloak's internal database tables. It owns the `identity_users` and `identity_sessions` tables in the configured PostgreSQL database. Keycloak remains the identity source of truth; changes are sent through Keycloak APIs and reflected in the local mirror.

## Responsibilities

- Periodically reconciles Keycloak users and sessions.
- Mirrors user profile, enabled and email-verification state.
- Tracks active and closed sessions with IP, start time, last access and client metadata.
- Updates profile data in Keycloak before synchronizing the local mirror.
- Marks a changed email as unverified and triggers Keycloak verification email.
- Requests password updates through Keycloak's required-action email flow; passwords are not stored by this service.
- Exposes user profile/session endpoints and administrator session analytics.

## Technology

Java 21, Spring Boot 3.5.7, Spring MVC, Spring Security OAuth2 Resource Server, Spring Data JPA and PostgreSQL.

## Keycloak setup

Create a confidential client named `analytics-identity-admin` in realm `google-analytics` and enable Service Accounts. Grant only the realm-management roles required by the deployed operations: `view-users` and `query-users` for synchronization, and `manage-users` for profile updates and required-action emails.

Set the client secret as `KEYCLOAK_IDENTITY_CLIENT_SECRET`. Configure realm SMTP for verification/password-update emails and allow the frontend redirect URI on the frontend client. Do not commit the client secret.

## Configuration

The main configuration is `src/main/resources/application.yml`.

| Variable | Default |
|---|---|
| `SERVER_PORT` | 8040 |
| `DB_URL` | jdbc:postgresql://localhost:5540/keycloak |
| `DB_USERNAME` | postgres |
| `KEYCLOAK_BASE_URL` | http://localhost:8280 |
| `KEYCLOAK_REALM` | google-analytics |
| `KEYCLOAK_ADMIN_CLIENT_ID` | analytics-identity-admin |
| `KEYCLOAK_ADMIN_CLIENT_SECRET` | required secret |
| `KEYCLOAK_SYNC_INTERVAL_MS` | 60000 |
| `CORS_ALLOWED_ORIGINS` | http://localhost:4200 |

## Run locally

```powershell
cd identity-management-service
mvn spring-boot:run
```

PostgreSQL and Keycloak must be reachable. Use environment variables to override local connection details.

## Docker Compose

From the repository root:

```powershell
docker compose -f docker-compose.yml -f identity-management-service/compose.yml up -d --build identity-management-service
```

HTTP port: 8040.

## API

- `GET /api/profile`
- `PUT /api/profile`
- `PUT /api/profile/password-reset`
- `GET /api/profile/sessions`
- `GET /api/admin/users` (ADMIN)
- `GET /api/admin/sessions/summary` (ADMIN)
- `GET /api/health`

Protected endpoints require a Keycloak bearer token. Admin endpoints require the ADMIN role.

## Tests

```powershell
mvn test
```
