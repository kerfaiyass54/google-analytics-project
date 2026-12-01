# Analytics Data Management tests

Tests mirror production packages under `src/test/java`. Use JUnit 5 for test cases and Mockito for repository, publisher, and other external dependencies. Keep database and Kafka dependent tests in a separately named integration-test suite.

Run: `./mvnw test` (Windows: `mvnw.cmd test`).
