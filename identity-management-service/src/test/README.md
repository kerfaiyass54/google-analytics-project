# Identity Management tests

Tests mirror production packages under `src/test/java`. Use JUnit 5 and Mockito for isolated service tests. Mock Keycloak HTTP calls and repositories in unit tests; do not require a live Keycloak or PostgreSQL container.

Run: `./mvnw test` (Windows: `mvnw.cmd test`).
