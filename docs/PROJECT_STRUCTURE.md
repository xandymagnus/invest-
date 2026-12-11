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
│   │   ├── pages/{accounts.html,categories.html,expensesByCategory.html,labels.html,management.html}
│   │   ├── favicon.png
│   │   └── index.html
│   ├── src/
│   │   ├── app/{appInitializer.js,main.js,router.js}
│   │   ├── features/
│   │   │   ├── accounts/{controllers,models,services,views}/
│   │   │   ├── categories/{controllers,models,services,views}/
│   │   │   ├── dashboard/{controllers,views}/
│   │   │   ├── labels/{controllers,models,views}/
│   │   │   ├── management/controllers/
│   │   │   ├── reports/{controllers,models,views}/
│   │   │   ├── search/{controllers,models,views}/
│   │   │   └── transactions/{controllers,models,services,views}/
│   │   ├── services/{apiService.js,storageService.js}
│   │   └── shared/
│   │       ├── styles/{global.css,reset.css,variables.css}
│   │       └── utils/{currency.js,date.js,validation.js}
│   └── package.json
├── tests/frontend/
│   ├── models/{accountModel.test.js,balanceModel.test.js,categoryModel.test.js,historicalReportModel.test.js,labelModel.test.js,transactionModel.test.js}
│   ├── services/storageService.test.js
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
- `tests/`: frontend model, storage, view, and utility tests.
- `docs/`: project documentation.

## Frontend

- `frontend/public/index.html`: dashboard page and JavaScript entry reference.
- `frontend/public/pages/accounts.html`, `categories.html`, and `labels.html`: dedicated management pages.
- `frontend/public/pages/management.html`: combined category, account, and label manager.
- `frontend/public/pages/expensesByCategory.html`: period-based category, account, label, payment-method, historical trend, and period-comparison analytics page.
- `frontend/public/assets/`: favicon and image assets.
- `frontend/src/app/main.js`: active dashboard entry module; it initializes the transaction controller.
- `appInitializer.js` and `router.js`: empty placeholders.

<<<<<<< HEAD
<<<<<<< HEAD
The transactions feature contains the implemented controller, models, and views. The search feature provides transaction filtering in its model, controller, and view. The accounts and categories features contain implemented controllers, models, and views. Dashboard, labels, and reports remain scaffolding.
=======
The transactions feature contains implemented controllers, models, views, and browser persistence integration. Accounts, categories, and labels contain implemented controllers, models, and views. The management controller initializes those three managers on the combined page. Reports aggregate category, account, label, and payment-method data for the shared reporting period. Dashboard and search remain scaffolding.
>>>>>>> docs/comments
=======
The transactions feature contains implemented controllers, models, views, and browser persistence integration. Accounts, categories, and labels contain implemented controllers, models, and views. The management controller initializes those three managers on the combined page. Reports calculate period summaries, historical monthly trends, comparisons, and category changes. Dashboard and search remain scaffolding.
>>>>>>> docs/comments

Shared CSS files are implemented under `frontend/src/shared/styles/`. `shared/utils/date.js` is implemented; `currency.js` and `validation.js` are empty. `apiService.js` and the transaction feature service are empty; `storageService.js` persists transactions, categories, accounts, and labels in browser `localStorage`.

## Backend

The `backend/app/` package paths correspond to planned application startup, core configuration/security, database access, models, repositories, routers, and services. All Python source files are currently empty. The backend test requirements and environment template files are empty too, so no backend dependency or runtime setup is defined.

## Tests and Package Manifests

The root `package.json` configures `npm test` with Node's built-in test runner and no third-party test dependency. `frontend/package.json` declares ES Module mode. Account, transaction, category, label, balance, expense-report, and storage tests are under `tests/frontend/models/` and `tests/frontend/services/`. The view and utility test files currently contain no tests.
