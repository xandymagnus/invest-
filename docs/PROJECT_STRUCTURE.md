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
│   │   │   ├── search/{controllers,models,views}/
│   │   │   └── transactions/{controllers,models,services,views}/
│   │   ├── services/{apiService.js,storageService.js}
│   │   └── shared/
│   │       ├── styles/{global.css,reset.css,variables.css}
│   │       └── utils/{currency.js,date.js,validation.js}
│   └── package.json
├── tests/frontend/
│   ├── models/{accountModel.test.js,balanceModel.test.js,transactionModel.test.js}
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
- `frontend/public/pages/accounts.html` and `categories.html`: account and category manager pages; the expense-by-category and management pages remain placeholders.
- `frontend/public/assets/`: favicon and image assets.
- `frontend/src/app/main.js`: active entry module; it initializes the transaction controller.
- `appInitializer.js` and `router.js`: empty placeholders.

The transactions feature contains the implemented controller, models, and views. The search feature provides transaction filtering in its model, controller, and view. The accounts and categories features contain implemented controllers, models, and views. Dashboard, labels, and reports remain scaffolding.

Shared CSS files are implemented under `frontend/src/shared/styles/`. `shared/utils/date.js` is implemented; `currency.js` and `validation.js` are empty. `apiService.js` is empty; `storageService.js` persists transactions, categories, and accounts in browser `localStorage`.

## Backend

The `backend/app/` package paths correspond to planned application startup, core configuration/security, database access, models, repositories, routers, and services. All Python source files are currently empty. The backend test requirements and environment template files are empty too, so no backend dependency or runtime setup is defined.

## Tests and Package Manifests

The root `package.json` configures `npm test` with Node's built-in test runner and no third-party test dependency. `frontend/package.json` declares ES Module mode. Account, transaction, category, balance, and storage tests are under `tests/frontend/models/` and `tests/frontend/services/`; existing view and utility test placeholders are empty.
