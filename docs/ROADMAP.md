# Roadmap

This roadmap distinguishes working functionality from folders and empty files that have only been created.

## Current Frontend

- [x] Load a browser ES Module entry point.
- [x] Show a responsive dashboard with shared CSS styles.
- [x] Add income and expense transactions.
- [x] Validate transaction amounts.
- [x] Calculate the in-session balance.
- [x] Render transaction rows and edit or delete transactions.
- [x] Add transaction identifiers and validation.
- [x] Add transaction descriptions and payment methods.
- [x] Persist transactions across page reloads.
- [x] Add category, account, and label associations.
- [x] Add account, category, and label management pages.

## Backend Foundation

- [x] Create directory and file placeholders for backend configuration, security, database, models, repositories, routers, and services.
- [ ] Implement a backend application and select its framework.
- [ ] Add dependency manifests and runnable development commands.
- [ ] Define and implement database connection, schema, and migrations.
- [ ] Implement domain models and repository operations.
- [ ] Implement API routes and request/response contracts.
- [ ] Add authentication and authorization as required.
- [ ] Connect the frontend to the backend.

## Planned Product Features

<<<<<<< HEAD
<<<<<<< HEAD
- [ ] Implement account, category, and label management.
- [x] Implement search and transaction filtering.
=======
=======
>>>>>>> docs/comments
- [x] Implement account, category, and label management.
- [ ] Implement search and transaction filtering.
>>>>>>> docs/comments
- [x] Implement expense analytics by category, account, label, and payment method.
- [ ] Implement monthly management and summaries.
- [ ] Wire up the existing dashboard, report, and search placeholders.

## Quality and Delivery

- [x] Configure the frontend test runner.
- [x] Write and run model and storage-service tests.
- [ ] Configure a backend test runner.
- [ ] Add frontend view and utility tests.
- [ ] Add linting/formatting configuration.
- [ ] Document environment variables and deployment.
- [ ] Review accessibility, security, and error handling.

## Current Status

The dashboard, transaction management, category management, account management, label management, combined management page, and period-based expense analytics are implemented using browser storage. Search, dashboard feature modules, backend services, API integration, database persistence, and authentication remain unimplemented.
