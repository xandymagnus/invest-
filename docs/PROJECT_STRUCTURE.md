# Project Structure

## Overview

```text
invest-/
├── .env.example                         # Empty environment template
├── .vscode/                             # Editor launch/settings
├── backend/
│   ├── app/
│   │   ├── core/{config.py,security.py}
│   │   ├── database/{database.py,session.py}
│   │   ├── models/{account.py,category.py,label.py,transaction.py}
│   │   ├── repositories/{account_repository.py,transaction_repository.py}
│   │   ├── routers/{accounts.py,categories.py,labels.py,reports.py,transaction.py}
│   │   ├── services/{report_service.py,transaction_service.py}
│   │   └── main.py
│   └── tests/{.env.example,requirements.txt}
├── frontend/
│   ├── public/
│   │   ├── assets/images/template.png
│   │   ├── pages/{expensesByCategory.html,management.html}
│   │   ├── favicon.ico
│   │   └── index.html
│   ├── src/
│   │   ├── app/{appInitializer.js,main.js,router.js}
│   │   ├── features/
│   │   │   ├── accounts/{controllers,models,services,views}/
│   │   │   ├── categories/{controllers,models,services,views}/
│   │   │   ├── dashboard/{controllers,views}/
│   │   │   ├── labels/{controllers,models,views}/
│   │   │   ├── reports/{controllers,models,views}/
│   │   │   ├── search/{controllers,views}/
│   │   │   └── transactions/{controllers,models,services,views}/
│   │   ├── services/{apiService.js,storageService.js}
│   │   └── shared/
│   │       ├── styles/{global.css,reset.css,variables.css}
│   │       └── utils/{currency.js,date.js,validation.js}
│   └── package.json
├── tests/frontend/
│   ├── models/{balanceModel.test.js,transactionModel.test.js}
│   ├── utils/date.test.js
│   └── views/{formView.test.js,summaryView.test.js,transactionView.test.js}
├── docs/
├── CHANGELOG.md
├── LICENSE
└── README.md
```

The brace notation groups files or directories with the same parent. A listed path does not imply that it contains an implementation; several files in this tree are empty.

## Root

- `README.md`, `CHANGELOG.md`, `LICENSE`: project overview, change history, and license.
- `.env.example`: empty environment-variable template.
- `.vscode/`: editor settings and launch configuration.
- `frontend/`: browser application and public assets.
- `backend/`: Python backend layer scaffolding.
- `tests/`: frontend test-file placeholders.
- `docs/`: project documentation.

## Frontend

- `frontend/public/index.html`: dashboard page and JavaScript entry reference.
- `frontend/public/pages/`: empty expense-by-category and management page placeholders.
- `frontend/public/assets/`: favicon and image assets.
- `frontend/src/app/main.js`: active entry module; it initializes the transaction controller.
- `appInitializer.js` and `router.js`: empty placeholders.

The transactions feature contains the currently implemented controller, models, and views. Its `services/transactionService.js` file is empty. The other features (accounts, categories, dashboard, labels, reports, and search) contain empty module placeholders.

Shared CSS files are implemented under `frontend/src/shared/styles/`. `shared/utils/date.js` is implemented; `currency.js` and `validation.js` are empty. The global API and storage services are also empty.

## Backend

The `backend/app/` package paths correspond to planned application startup, core configuration/security, database access, models, repositories, routers, and services. All Python source files are currently empty. The backend test requirements and environment template files are empty too, so no backend dependency or runtime setup is defined.

## Tests and Package Manifests

The six files under `tests/frontend/` are empty. `frontend/package.json` is empty, so no frontend dependencies, scripts, or test runner are declared. There is no configured project test command.
