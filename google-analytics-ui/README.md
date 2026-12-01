# Google Analytics UI

Angular 21 single-page application for the Google Play analytics platform.

## Responsibilities

- Provides the dashboard and application listing.
- Provides EDA analysis, saved EDA history and export workflows.
- Provides prediction and prediction-history experiences.
- Provides role-aware operations and administration pages.
- Integrates with Keycloak authentication and protected backend APIs.
- Displays notifications and user profile/session information.

## Technology

Angular 21, TypeScript, RxJS, Bootstrap 5, Bootstrap Icons, Chart.js and keycloak-js. Unit tests use Vitest with Angular testing utilities.

## Requirements

Use a Node.js version compatible with the Angular 21 toolchain and npm 11 as specified by the package metadata. Install dependencies from the lockfile.

## Run locally

```powershell
cd google-analytics-ui
npm ci
npm start
```

Open `http://localhost:4200`. The development server reloads when source files change.

## Configuration and backend URLs

Backend service URLs and Keycloak settings are configured in the application source. Ensure the corresponding backend services and Keycloak realm are running and that frontend client redirect/CORS settings allow `http://localhost:4200`.

The application uses the Keycloak realm `google-analytics`; protected API requests use the authenticated bearer token.

## Build and tests

```powershell
npm run build
npm test
```

For a one-time test run in CI, use the Angular CLI's non-watch test option supported by the installed version.

## Project structure

- `src/app/core`: authentication, guards, interceptors and API services.
- `src/app/features`: dashboard, EDA, operations, predictions, notifications and profile pages.
- `src/app/shared`: reusable components, models, directives and chart utilities.
