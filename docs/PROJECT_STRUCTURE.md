# Project Structure

## Overview

```text
invest-/
├── frontend/
│   ├── public/
│   │   ├── assets/
│   │   │   ├── icons/
│   │   │   └── images/
│   │   ├── pages/
│   │   │   ├── expensesByCategory.html
│   │   │   └── management.html
│   │   └── index.html
│   ├── src/
│   │   ├── app/
│   │   │   ├── appInitializer.js
│   │   │   ├── main.js
│   │   │   └── router.js
│   │   ├── features/
│   │   │   ├── accounts/
│   │   │   ├── categories/
│   │   │   ├── dashboard/
│   │   │   ├── labels/
│   │   │   ├── reports/
│   │   │   ├── search/
│   │   │   └── transactions/
│   │   ├── services/
│   │   │   ├── apiService.js
│   │   │   └── storageService.js
│   │   └── shared/
│   │       ├── styles/
│   │       └── utils/
│   └── package.json
├── tests/frontend/
│   ├── models/
│   ├── utils/
│   └── views/
├── docs/
├── backend/
├── CHANGELOG.md
├── README.md
└── LICENSE
```

## Root Directories

- `frontend/`: Browser application and public assets.
- `tests/`: JavaScript frontend tests.
- `docs/`: Architecture and process documentation.
- `backend/`: Reserved for future server implementation; it currently has no source files.
- `.vscode/`: Visual Studio Code workspace settings and launch configuration.

## Frontend Entry and Application

- `frontend/public/index.html` is the main dashboard page.
- `frontend/src/app/main.js` imports and executes the transaction controller.
- `appInitializer.js` is currently a placeholder.
- `router.js` is currently a placeholder.

## Feature Modules

The active transaction feature is under `frontend/src/features/transactions/`:

- `controllers/transactionController.js`
- `models/balanceModel.js`
- `models/transactionModel.js`
- `services/transactionService.js`
- `views/formView.js`
- `views/summaryView.js`
- `views/transactionView.js`

Accounts, categories, dashboard, labels, reports, and search contain feature folders and scaffolding files. Most of those files are empty.

## Shared Code

- `frontend/src/shared/styles/reset.css`: CSS normalization.
- `frontend/src/shared/styles/variables.css`: Theme variables.
- `frontend/src/shared/styles/global.css`: Layout and component styles.
- `frontend/src/shared/utils/date.js`: Current date formatting.
- `currency.js` and `validation.js`: Currently empty utility placeholders.

## Public Assets

- `frontend/public/assets/icons/`
- `frontend/public/assets/images/template.png`
- `frontend/public/pages/expensesByCategory.html`
- `frontend/public/pages/management.html`

The two page files are currently empty.