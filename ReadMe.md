# Conduit RealWorld — Automation Framework

A scalable end-to-end automation framework for the **Conduit RealWorld application**, built with **Playwright, TypeScript, REST APIs, and PostgreSQL**.

The framework validates application behavior across multiple layers — **API, database, and UI** — and is integrated with **GitHub Actions CI** for automated execution.

---

## Project Overview

This project demonstrates an industry-style automation approach rather than UI-only test automation.

The framework validates business flows across the application stack:

```text
Test Data / Generators
        ↓
     Test Layer
        ↓
    API Layer
        ↓
   Database Layer
        ↓
      UI Layer
        ↓
    Validation
```

A typical test may create data through an API, validate that the data was persisted correctly in PostgreSQL, and then verify that the same data is correctly represented in the UI.

---

## Application Under Test

The automation framework targets the Conduit RealWorld application.

**Application stack:**

* Node.js
* Express
* Sequelize
* PostgreSQL
* React
* Vite

The application is maintained separately from this automation framework.

---

## Technology Stack

| Technology     | Purpose                           |
| -------------- | --------------------------------- |
| Playwright     | UI and API automation             |
| TypeScript     | Framework and test implementation |
| PostgreSQL     | Database validation               |
| Node.js        | Runtime                           |
| Faker          | Dynamic test-data generation      |
| GitHub Actions | CI execution                      |
| npm            | Dependency management             |

---

## Automation Strategy

The framework follows a layered architecture with clear separation of responsibilities.

### API Layer

Responsible for:

* Sending API requests
* Handling request payloads
* Returning API responses
* Authentication-related API operations
* Article, comment, favorite, follow and user operations

API functions do **not** generate test data or perform test assertions.

---

### Database Layer

Responsible for:

* PostgreSQL connectivity
* Database queries
* Retrieving persisted application data
* Supporting database-level validation
* Direct database cleanup where an API operation is unavailable

Database functions remain independent of Playwright fixtures and test orchestration.

---

### Page Layer

The framework uses a **function-based Page Object Model**.

Pages encapsulate:

* Locators
* UI actions
* Navigation
* Page-level interactions

Tests remain responsible for deciding **what** should be validated.

---

### Test Data

Reusable test-data templates are maintained separately from test logic.

Dynamic values such as usernames and email addresses are generated at runtime to prevent collisions between test executions.

---

### Validation Helpers

Validation logic is separated from API, database and UI actions.

Examples include:

* API response validation
* User database validation
* Article database validation
* Comment validation
* Favorite validation
* Follow validation

This keeps assertions consistent and prevents business validation from being duplicated across tests.

---

### Workflows & Cleanup

Reusable workflows handle common business operations and cleanup activities.

Cleanup is treated as part of the test design rather than relying on a manually reset environment.

Where an application API does not provide a required delete operation, database-level cleanup is used where appropriate.

---

## End-to-End Business Flow

The framework validates business flows such as:

```text
Register User A
      ↓
Create Article
      ↓
Logout
      ↓
Register User B
      ↓
Follow User A
      ↓
Open Your Feed
      ↓
Verify Article
      ↓
Favorite Article
      ↓
Add Comment
      ↓
Logout
      ↓
Login as User A
      ↓
Delete Article
      ↓
Cleanup
```

This allows the framework to validate not only individual endpoints or pages, but also the relationships between application features.

---

## API → Database → UI Validation

One of the primary goals of the framework is to validate the same business operation across application layers.

For example:

```text
API
 │
 │ Create Article
 ↓
Application
 │
 ↓
PostgreSQL
 │
 │ Verify persistence
 ↓
UI
 │
 │ Verify representation
 ↓
Test Result
```

This provides stronger coverage than validating only the HTTP response or only the visible UI.

---

## Test Data Strategy

The framework uses dynamically generated test data to reduce test-data collisions.

User data is generated from reusable templates and supplemented with unique runtime values.

Examples include:

* Unique usernames
* Unique email addresses
* Dynamic article data
* Dynamic comment data

This allows tests to create their own data instead of depending on hard-coded shared records.

---

## Environment Configuration

The framework supports environment-specific configuration.

Environment files are separated by environment:

```text
.env.dev
.env.qa
```

Environment selection is controlled through the `ENV` variable.

For example:

```bash
ENV=dev npm test
```

or:

```bash
ENV=qa npm test
```

The environment loader selects the appropriate environment file while the framework continues to use the existing `process.env.*` configuration.

The CI pipeline explicitly runs the automation suite against the **DEV environment configuration**.

> Environment files should contain only appropriate non-sensitive configuration. Secrets required by the application are supplied through the CI environment rather than committed to source control.

---

## Running the Tests Locally

### Install dependencies

```bash
npm ci
```

### Install Playwright browsers

```bash
npx playwright install
```

### Run against DEV

```bash
ENV=dev npm test
```

### Run against QA

```bash
ENV=qa npm test
```

---

## CI Pipeline

The framework is integrated with **GitHub Actions**.

The CI pipeline performs the following:

```text
GitHub Push / Pull Request
          ↓
Checkout Automation Framework
          ↓
Checkout Application Under Test
          ↓
Setup Node.js
          ↓
Install Dependencies
          ↓
Start PostgreSQL
          ↓
Run Database Migrations
          ↓
Start Backend
          ↓
Start Frontend
          ↓
Run Readiness Checks
          ↓
Execute Playwright Tests
          ↓
Generate Test Report
          ↓
Upload Report Artifact
```

The pipeline currently represents **Continuous Integration (CI)**. Deployment is intentionally outside the scope of this project.

---

## CI Environment

The application and automation framework run as separate repositories.

During CI:

* The automation framework is checked out as the primary repository.
* The Conduit application is checked out into a separate `conduit-app` directory.
* PostgreSQL runs as a GitHub Actions service container.
* Database migrations are executed before tests.
* Backend and frontend services are started before test execution.
* Application secrets are supplied through GitHub Secrets.
* The automation suite runs using the DEV environment configuration.

This allows the CI pipeline to build the required test environment from scratch.

---

## Test Reporting & Failure Diagnostics

Playwright HTML reports are generated for each CI execution.

The CI workflow uploads the Playwright report as a GitHub Actions artifact so that test results can be inspected after the workflow completes.

Failure diagnostics include:

* HTML report
* Screenshots on failure
* Trace collection on retry
* Video retention on failure

These artifacts help investigate failures without reproducing the issue locally.

---

## Project Structure

```text
.
├── API/
│   ├── article-api.ts
│   ├── auth-api.ts
│   ├── comment-api.ts
│   ├── fav-article-api.ts
│   ├── follow-user-api.ts
│   └── user-api.ts
│
├── Pages/
│   ├── ArticlesPage.ts
│   ├── HomePage.ts
│   ├── LoginPage.ts
│   ├── SettingsPage.ts
│   ├── UserPage.ts
│   └── UserProfilePage.ts
│
├── Utils/
│   ├── config.ts
│   ├── generateArticle.ts
│   └── generateComment.ts
│
├── Validation_helpers/
│   ├── validateAPIResponse.ts
│   ├── validateArticleViaDb.ts
│   ├── validateArticles.ts
│   ├── validateCommentsdb.ts
│   ├── validateFavArticleRes.ts
│   ├── validateFollowResponse.ts
│   ├── validateUserResponse.ts
│   └── validateUserResponseViaDb.ts
│
├── db/
│   └── postgres-client.ts
│
├── workflows/
│   ├── cleanupArticlesWorkflow.ts
│   ├── cleanupCommentsWorkflow.ts
│   └── cleanupFollowUsersWorkflow.ts
│
├── test_data/
│   └── userConfig.json
│
├── config/
│   └── env.ts
│
├── tests/
│
├── playwright.config.ts
├── package.json
└── ReadMe.md
```

---

## Design Principles

The framework follows several core principles:

### Separation of Concerns

Each layer has a defined responsibility.

### Test-Owned Data

Tests and data generators determine the data used by a scenario.

### Reusable Actions

API, UI and database operations are reusable and independent from individual tests.

### Centralized Validation

Assertions are kept in validation helpers where appropriate.

### Independent Cleanup

Tests clean up the data they create wherever possible.

### Environment Independence

Environment selection is separated from test implementation.

### CI Reproducibility

The CI pipeline creates the required application and database environment instead of relying on a pre-existing local setup.

---

## What This Framework Demonstrates

This project demonstrates experience with:

* End-to-end test automation
* API automation
* UI automation
* Database validation
* PostgreSQL
* Test-data generation
* Authentication flows
* Cross-layer validation
* Test cleanup strategies
* Function-based Page Object Model
* TypeScript
* Playwright
* Environment configuration
* Git and GitHub workflows
* Continuous Integration
* Automated test reporting
* Failure diagnostics

---

## Future Improvements

Potential future enhancements include:

* Additional test tagging and selective execution
* Expanded regression coverage
* Improved parallel execution
* Dedicated application health endpoints
* Additional CI optimizations
* More extensive test reporting
* Deployment automation / Continuous Delivery

These are intentionally kept outside the current scope until the core automation and CI pipeline remain stable.

---

## Author

**Ruchika Sehgal**

Senior QA Engineer | Test Automation | API | UI | Database | CI

---

## License

This project is intended for learning, demonstration and portfolio purposes.
