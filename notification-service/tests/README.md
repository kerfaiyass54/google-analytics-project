# Notification Service tests

Use Node.js built-in `node:test` and `node:assert/strict`. Keep tests in this directory with `*.test.js` filenames. Extract deterministic event mapping and authorization decisions into pure functions so they can be tested without Kafka, PostgreSQL, or a remote Keycloak instance.

Run: `npm test`.
