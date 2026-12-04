# Roadmap

This document tracks the development progress and planned improvements for Invest+.

## Phase 1 — Core Transactions

- [x] Create the main HTML structure.
- [x] Implement the responsive dashboard layout.
- [x] Create income and expense forms.
- [x] Implement transaction value validation.
- [x] Implement transaction object creation.
- [x] Calculate the accumulated balance.
- [x] Display the current balance.
- [x] Display the current transaction date.
- [x] Render transactions as individual table rows.

## Phase 2 — Code Organization

- [x] Organize JavaScript using ES Modules.
- [x] Implement a lightweight MVC-inspired architecture.
- [x] Separate models, views, controllers, services, and utilities.
- [x] Add feature-oriented source folders.
- [x] Centralize CSS variables.
- [x] Move public assets and source styles under `frontend/`.
- [ ] Implement routing through `app/router.js`.
- [ ] Implement application initialization through `appInitializer.js`.

## Phase 3 — Transaction Management

- [x] Implement transaction value editing.
- [ ] Implement transaction deletion.
- [ ] Add transaction identifiers.
- [ ] Improve form validation and error feedback.
- [ ] Add transaction descriptions.
- [ ] Persist transactions.

## Phase 4 — Financial Organization

- [ ] Implement category management.
- [ ] Implement account management.
- [ ] Implement label management.
- [ ] Add transaction filtering.
- [ ] Add transaction search.
- [ ] Connect the planned feature modules.

## Phase 5 — Financial Overview

- [ ] Implement expense visualization by category.
- [ ] Develop the monthly management page.
- [ ] Add monthly financial summaries.
- [ ] Compare planned and actual expenses.
- [ ] Implement report and dashboard models and views.

## Phase 6 — Data Persistence

- [ ] Define a persistence strategy.
- [ ] Implement `storageService.js`.
- [ ] Implement `apiService.js` and backend integration.
- [ ] Implement transaction persistence.
- [ ] Load previously saved transactions.
- [ ] Preserve financial balance between sessions.

## Phase 7 — Quality and Testing

- [ ] Configure a frontend test runner.
- [ ] Add package scripts for tests.
- [ ] Implement automated tests.
- [ ] Improve error handling.
- [ ] Review application accessibility.
- [x] Improve responsive behavior for the main dashboard.

## Development Status

Invest+ is currently a browser-only transaction dashboard. Its implemented scope is income and expense entry, table display, balance calculation, and amount editing.

The backend, database, API, persistence, search, category, account, label, report, and monthly-management features are not implemented yet.