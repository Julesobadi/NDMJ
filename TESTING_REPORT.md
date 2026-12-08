# Continuous Integration and Testing Report

## Purpose

The project uses GitHub Actions to catch build, type, backend, and browser-flow regressions before changes are merged. The workflows run on pushes to `main` and `Comment-Features-v2`, and on pull requests targeting `main`:

- [Build and backend checks](.github/workflows/BuildandChecksBackend.yml)
- [Cypress end-to-end checks](.github/workflows/cypress.yml)

The workflows use Node.js 24 and install the locked dependencies with `npm ci`.

## Automated checks

The build workflow runs the frontend TypeScript check, production frontend build, backend entry-point syntax check, and Vitest backend tests with V8 coverage. Backend coverage output is uploaded as a GitHub Actions artifact for 14 days.

The Cypress workflow starts a temporary MongoDB service, the Express backend, and the Vite frontend. It seeds a public recipe and runs Cypress against the running application. Frontend Istanbul instrumentation is enabled for this job. Cypress videos, screenshots, and generated coverage output are uploaded as artifacts for 14 days, including when a job fails.

## Test levels and rationale

- **Unit tests:** `backend/tests/authGuard.test.js` checks logged-in and logged-out session behavior. These are fast checks of a small backend responsibility.
- **API/integration tests:** `backend/tests/authRoutes.test.js` uses Supertest to check that unauthenticated profile and preference requests are rejected. Cypress setup and assertions also exercise the real Express API with a temporary MongoDB database.
- **Acceptance/end-to-end tests:** Cypress runs the app in a browser. It covers guest browsing and read-only public recipe details, account flows, opening a recipe with its persisted comments, liking and favouriting a recipe, managing one's own comment, and restricting a private recipe to its owner. Browser tests complement rather than replace focused backend tests.

## Coverage and linting

Coverage is collected for backend tests and instrumented frontend code during Cypress runs. The resulting reports are retained as workflow artifacts. There is no coverage percentage threshold yet: the current test set is a baseline, and a threshold should be agreed after reviewing the first reports rather than chosen arbitrarily.

Linting is not currently part of CI. The repository has no agreed ESLint configuration or lint script. Adding an unreviewed rule set could create noisy failures, so the team should agree on rules and ownership before making lint a required check.

## Limitations and evidence

The Cypress suite creates isolated accounts and recipes through the API, then verifies user-facing behavior in the browser. It does not replace a broader set of independent recipe-route integration tests. The automated checks currently run on the listed branch and pull-request events, but whether GitHub requires them before merge depends on repository branch-protection settings.

The [GitHub Actions run list](https://github.com/Julesobadi/NDMJ/actions) is the evidence location. Add direct links to successful build and Cypress runs after the first run of this workflow revision; no result is claimed here before that run completes. Locally, the TypeScript check, production build, backend syntax check, and all six backend tests passed on Node.js 26. The Cypress suite was not run locally because MongoDB and `backend/.env` were unavailable; the CI workflow provides a temporary MongoDB service.
