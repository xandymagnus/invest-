# Architecture

## Overview

Invest+ is a browser-only application organized with JavaScript ES Modules and a lightweight MVC-inspired structure. Source code is grouped by feature and shared infrastructure.

## Runtime Layers

### Entry Point

`frontend/src/app/main.js` initializes the transaction controller.

### Controllers

The transaction controller coordinates DOM events, models, and views. Its responsibilities include:

- Handling income and expense form interactions.
- Validating transaction values.
- Creating and rendering transactions.
- Updating the balance generator.
- Opening the edit dialog.
- Recalculating the balance after an amount change.

Feature controller directories for accounts, categories, dashboard, labels, reports, and search exist for planned or future implementations.

### Models

- `transactionModel.js` validates values and creates transaction objects.
- `balanceModel.js` maintains the accumulated balance through a generator.
- Additional feature model directories exist as implementation placeholders.

Models do not directly manipulate the DOM.

### Views

- `formView.js` controls form visibility and reads or clears input values.
- `transactionView.js` creates and updates table rows.
- `summaryView.js` renders the current balance.

Views manipulate the DOM but do not coordinate the complete application workflow.

### Services

- `transactionService.js` is currently empty.
- `apiService.js` is currently empty and reserved for HTTP communication.
- `storageService.js` is currently empty and reserved for persistence.

These modules are scaffolding; no service currently accesses a network or browser storage.

### Shared Utilities

- `date.js` returns the current date as `M/D/YYYY`.
- `currency.js` is currently a placeholder.
- `validation.js` is currently a placeholder.

### Shared Styles

`frontend/src/shared/styles/` contains:

- `reset.css` for browser-style normalization.
- `variables.css` for theme colors, spacing, radii, and shadows.
- `global.css` for the application layout and component styles.

## Transaction Flow

1. The user opens the income or expense form.
2. The controller reads one of the input values.
3. `transactionModel` validates the amount.
4. `createTransaction()` creates an object with type, date, and value.
5. `transactionView` creates a `<tr>` with data attributes and action controls.
6. `balanceModel` updates the accumulated balance.
7. `summaryView` renders the total.

## Transaction Editing Flow

1. The user selects the edit action for a table row.
2. The controller reads type, date, and value from `dataset`.
3. A native `<dialog>` receives the current amount.
4. The amount is validated before saving.
5. The balance difference is applied according to whether the row is income or expense.
6. The row and summary are updated.

## Module Communication

Modules communicate with ES Module `import` and `export` statements. The browser loads `main.js` from `frontend/public/index.html`.

## State and Persistence

All state is held in JavaScript memory. The balance generator retains the current total, and transaction rows are created directly in the DOM. Reloading the page recreates the initial state and clears all transactions.