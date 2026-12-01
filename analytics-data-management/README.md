# Analytics Data Management

Spring Boot REST service that manages the Google Play application dataset.

## Responsibilities

- Exposes application CRUD endpoints through `GooglePlayAppController`.
- Imports and cleans Google Play Store CSV records.
- Exposes dataset statistics through `GooglePlayAppStatisticsController`.
- Uses Spring Data JPA repositories and PostgreSQL persistence.
- Validates Keycloak JWTs as an OAuth2 resource server.
- Publishes application lifecycle events through Kafka after successful transactions.

## Technology

- Java 21
- Spring Boot 4.1.1
- Spring MVC, Spring Security and OAuth2 Resource Server
- Spring Data JPA / PostgreSQL
- Apache Kafka
- Maven Wrapper

## Configuration

Configuration is in `src/main/resources/application.properties`.

| Property | Default |
|---|---|
| HTTP port | `8880` |
| PostgreSQL URL | `jdbc:postgresql://localhost:5540/analyticsforgoogle` |
| Keycloak issuer | `http://localhost:8280/realms/google-analytics` |
| JWT audience | `google-analytics-api` |
| Kafka bootstrap | `localhost:9099` |

Override connection settings with Spring environment variables or command-line properties. Do not commit credentials.

## Run locally (Windows PowerShell)

Start PostgreSQL, Keycloak and Kafka first. Then:

```powershell
cd analytics-data-management
.\mvnw.cmd spring-boot:run
```

Build and run the packaged application:

```powershell
.\mvnw.cmd clean package
java -jar target\analyticsforgoogle-0.0.1-SNAPSHOT.jar
```

## API

The main controller is `GooglePlayAppController`; statistics are handled by `GooglePlayAppStatisticsController`. Inspect the controller mappings or the running Spring application for the exact route definitions.

## Persistence and events

The service connects to the configured PostgreSQL database and manages JPA entities. Kafka producer settings use string keys and JSON values. Application lifecycle events are published after transaction commit through `NotificationEventPublisher`.

## Tests

```powershell
.\mvnw.cmd test
```

See `src/test` for JUnit tests.
