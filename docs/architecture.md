# Architecture

## Overview

The repository is arranged as a frontend application plus a planned backend. Only the transaction dashboard currently has executable application logic. Backend modules and most feature modules are empty scaffolding; there is no active frontend-to-backend integration.

## Frontend

### Startup

`frontend/public/index.html` loads shared CSS and `frontend/src/app/main.js` as a browser module. `main.js` calls `initializeTransactionController()` directly. The separate `appInitializer.js` and `router.js` files are empty.

### Implemented Transaction Feature

- **Controller:** `transactionController.js` wires add-income/add-expense form actions, validation, transaction creation, balance updates, and the edit dialog.
- **Models:** `transactionModel.js` validates an amount and constructs `{ type, date, value }`; `balanceModel.js` accumulates income minus expenses.
- **Views:** `formView.js` reads and clears form inputs; `transactionView.js` creates and updates table rows; `summaryView.js` displays the balance.
- **Date utility:** `shared/utils/date.js` formats the browser's local date as `M/D/YYYY`.

The controller is coupled to DOM elements in the dashboard page. Transaction rows are stored only in the DOM, and the running balance is held by a generator in memory.

### Frontend Scaffolding

Feature directories exist for accounts, categories, dashboard, labels, reports, and search, but their modules are empty. Transaction service, API service, storage service, currency and validation utilities are also empty. They do not currently add service, search, persistence, or reporting behavior.

### Styles

- `reset.css`: browser normalization.
- `variables.css`: colors, spacing, radii, and shadows.
- `global.css`: dashboard layout and components.

## Backend Scaffold

The `backend/app/` tree names the intended layers:

- `main.py`: application entry point.
- `core/`: configuration and security.
- `database/`: database setup and session.
- `models/`: account, category, label, and transaction models.
- `repositories/`: account and transaction data access.
- `routers/`: account, category, label, report, and transaction routes.
- `services/`: report and transaction operations.

All these Python files are empty. Consequently, no web framework, route, authentication behavior, database connection, model schema, or backend service is currently implemented. This directory layout describes intended separation only.

## Current Data Flow

1. The user chooses income or expense and submits a value.
2. The controller converts the input to a number and calls the transaction value validator.
3. It creates a transaction with the type, current date, and amount.
4. The view creates a table row and stores these fields in its `dataset`.
5. The balance generator updates the total; the summary view renders it.
6. Editing a row applies the amount difference to the running balance and updates the row.

## Persistence and Boundaries

No browser storage, API request, or database operation is active. Reloading the page clears the transaction rows and balance. The backend scaffold is not started by the frontend and has no documented API contract.