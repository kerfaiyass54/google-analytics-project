# Automated Testing Guide

This repository contains independently deployed applications. Run each application's unit tests from its own directory; unit tests should not require Docker, PostgreSQL, Kafka, Elasticsearch, or a running Keycloak instance.

## Test matrix

| Application | Framework | Test location | Command |
|---|---|---|---|
| Analytics Data Management | JUnit 5, Mockito | `analytics-data-management/src/test/java` | `./mvnw test` (Windows: `mvnw.cmd test`) |
| Identity Management | JUnit 5, Mockito, Spring Test | `identity-management-service/src/test/java` | `mvn test` |
| EDA | pytest | `google-analytics-eda/tests` | `python -m pytest -q` |
| Prediction | pytest | `google-analytics-prediction/tests` | `python -m pytest -q` |
| Prediction Events | pytest | `google-analytics-prediction-events/tests` | `python -m pytest -q` |
| Notification Service | Node.js built-in test runner | `notification-service/tests` | `npm test` |
| Angular UI | Angular TestBed with Vitest | Colocated `*.spec.ts` files | `npm test -- --watch=false` |

## Run tests

### Spring Boot applications

Run each service separately:

```powershell
cd analytics-data-management
.\mvnw.cmd test

cd ..\identity-management-service
.\mvnw.cmd test
```

### Python services

Create and activate a virtual environment for each service, then install its own requirements:

```powershell
cd google-analytics-eda
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m pytest -q
```

Repeat for `google-analytics-prediction` and `google-analytics-prediction-events`.

### Notification service

```powershell
cd notification-service
npm install
npm test
```

Tests use `node:test` and `node:assert`; no additional test framework is required.

### Angular UI

```powershell
cd google-analytics-ui
npm ci
npm test -- --watch=false
```

## Organization rules

- Keep tests inside the application they verify.
- Java test packages mirror the corresponding production package.
- Python test modules use descriptive `test_*.py` names.
- Node tests use descriptive `*.test.js` names under `notification-service/tests`.
- Angular specs remain next to the component or service they verify.
- Mock external boundaries in unit tests. Put tests that require real infrastructure in separately named integration-test suites.
- Prefer behavior assertions over tests that only assert an object was constructed.
- Add a regression test whenever a production bug is fixed.

## Current coverage focus

- Analytics Data Management: CSV row cleaning, owner assignment, duplicate rejection, and creation-event publishing.
- Identity Management: profile synchronization, email verification behavior, password-reset delegation, and session summaries.
- EDA: dataframe normalization, empty datasets, invalid categories, and free/paid aggregation.
- Prediction: install bucket boundaries and rating validation.
- Prediction Events: dashboard aggregation, missing-index behavior, and result limits.
- Notifications: event-to-recipient mapping, fallbacks, unknown events, and Keycloak role resolution.
- UI: application HTTP operations and notification-page filtering/actions.
