# Architecture

## Overview

The repository is arranged as a frontend application plus a planned backend. Only the transaction dashboard currently has executable application logic. Backend modules and most feature modules are empty scaffolding; there is no active frontend-to-backend integration.

## Frontend

### Startup

`frontend/public/index.html` loads shared CSS and `frontend/src/app/main.js` as a browser module. `main.js` calls `initializeTransactionController()` directly. The separate `appInitializer.js` and `router.js` files are empty.

### Implemented Transaction Feature

- **Controller:** `transactionController.js` coordinates transaction registration, ID-based editing and deletion, collection changes, and balance updates.
- **Models:** `transactionModel.js` validates, creates, updates, and removes `{ id, type, date, value }` transactions; `balanceModel.js` calculates income minus expenses from the collection.
- **Views:** `formView.js` reads and clears form inputs; `transactionView.js` renders rows and manages transaction actions and the edit dialog; `summaryView.js` displays the balance.
- **Storage service:** `storageService.js` loads and saves the transaction collection in browser `localStorage`.
- **Date utility:** `shared/utils/date.js` formats the browser's local date as `M/D/YYYY`.

The controller is coupled to DOM elements in the dashboard page. The in-memory transaction collection is the source of truth during execution; the table and balance are rendered from that collection.

### Frontend Scaffolding

Feature directories exist for accounts, categories, dashboard, labels, reports, and search, but their modules are empty. Transaction service, API service, currency and validation utilities are also empty.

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
4. The controller adds the transaction to its collection and saves the collection through the storage service.
5. The view creates a table row; the balance is calculated from the collection and rendered by the summary view.
6. Editing or deleting identifies a transaction by ID, updates the collection, saves it, and refreshes the row and balance.

## Persistence and Boundaries

Transactions are stored under the `investPlus.transactions.v1` `localStorage` key. The balance is not stored; it is recalculated from loaded transactions. Invalid saved JSON is reported and treated as an empty collection. No API request or database operation is active. The backend scaffold is not started by the frontend and has no documented API contract.