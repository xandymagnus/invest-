# Architecture

## Overview

The repository is arranged as a frontend application plus a planned backend. The dashboard, transaction manager, category manager, account manager, label manager, and combined management page have executable application logic. Backend modules, reports, search, and dashboard feature modules remain empty scaffolding; there is no active frontend-to-backend integration.

## Frontend

### Startup

`frontend/public/index.html` loads shared CSS and `frontend/src/app/main.js` as a browser module. `main.js` calls `initializeTransactionController()` directly. Dedicated pages load their feature controllers directly, and `management.html` loads `managementController.js`, which initializes category, account, and label controllers. The separate `appInitializer.js` and `router.js` files are empty.

### Implemented Transaction Feature

- **Controller:** `transactionController.js` coordinates transaction registration, ID-based editing and deletion, collection changes, and balance updates.
- **Models:** `transactionModel.js` validates, creates, updates, and removes transactions with identifiers, dates, descriptions, payment methods, category, account, and label associations; `balanceModel.js` calculates income minus expenses from the collection.
- **Views:** `formView.js` reads and clears form inputs; `transactionView.js` renders rows and manages transaction actions and the edit dialog; `summaryView.js` displays the balance.
- **Storage service:** `storageService.js` loads and saves transactions, categories, accounts, and labels in browser `localStorage`.
- **Date utility:** `shared/utils/date.js` formats the browser's local date as `YYYY-MM-DD`.

The controller is coupled to DOM elements in the dashboard page. The in-memory transaction collection is the source of truth during execution; the table and balance are rendered from that collection.

### Implemented Category Feature

- **Controller:** `categoryController.js` coordinates category creation, editing, deletion, and persistence.
- **Model:** `categoryModel.js` validates category names/colors, generates IDs, and prevents deleting categories referenced by transactions.
- **View:** `categoryView.js` renders the category list and manages the category form.
- **Transaction integration:** category IDs are selected during registration and can be changed or cleared in the transaction edit dialog. Category names and colors remain on the category object rather than being copied into transactions.
- **Page:** `frontend/public/pages/categories.html` provides the category manager.

### Implemented Account and Label Features

- **Accounts:** account controllers, models, and views support create, edit, delete, initial balances, account types, colors, and calculated balances. Deleting an account preserves linked transactions by clearing their account association.
- **Labels:** label controllers, models, and views support create, edit, and delete operations. Deleting a label removes its association from linked transactions.
- **Management page:** `management.html` combines category, account, and label management.

### Implemented Reports

The report controller loads transactions, categories, accounts, and labels and sends them through one period-filtered report model. The model aggregates category, account, label, and payment-method statistics without changing stored transaction data. The report view shares the selected month/custom-range controls across every section and renders tables plus canvas charts. Label totals remain non-exclusive because one expense can contribute to multiple labels.

Feature directories exist for dashboard and search, but their modules are empty. The transaction service, API service, currency utility, and validation utility are also empty.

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

1. The user chooses income or expense and supplies a value, date, description, payment method, category, account, and optional labels.
2. The controller validates the input and creates a transaction with a generated identifier.
3. The controller adds the transaction to its collection and saves the collection through the storage service.
4. The view creates a table row; the balance is calculated from the collection and rendered by the summary view.
5. Editing or deleting identifies a transaction by ID, updates the collection, saves it, and refreshes the row and balance.

## Persistence and Boundaries

Transactions, categories, accounts, and labels are stored under `investPlus.transactions.v1`, `investPlus.categories.v1`, `investPlus.accounts.v1`, and `investPlus.labels.v1` `localStorage` keys. The balance is not stored; it is recalculated from loaded transactions. Invalid saved JSON or entries are reported and ignored. Missing category, account, and label references are cleared from loaded transactions. No API request or database operation is active. The backend scaffold is not started by the frontend and has no documented API contract.