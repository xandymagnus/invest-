# Invest+

Invest+ is a personal-finance project with a browser-based dashboard and an emerging backend structure. The frontend supports recording, editing, and deleting income and expenses, organizing them by category and financial account, and persisting data in the browser.

## Current Functionality

- Add income and expense entries from the dashboard.
- Reject amounts outside the range `(0, 1,000,000,000]`.
- Show transaction type, amount, date, and transaction actions in a table.
- Edit or delete individual transactions.
- Search transactions by description and combine date, type, account, category, label, payment method, and amount filters.
- Keep the dashboard balance calculated from the complete transaction collection while viewing filtered results.
- Create, edit, and delete transaction categories.
- Assign categories to transactions and change them while editing.
- Create, edit, and delete labels, and assign multiple labels to each transaction.
- Create, edit, and delete accounts, each with its own initial and calculated balance.
- Assign accounts to transactions and change them while editing.
- Preserve transactions when deleting an account by clearing their account association after confirmation.
- Persist transactions in browser `localStorage` and restore them on reload.
- Persist categories and accounts in browser `localStorage`.
- Persist labels and transaction label associations in browser `localStorage`.
- Calculate the global balance from transactions and each account balance from its initial balance and linked transactions.
- View expense statistics by category for a selected month or custom date range, including income, balance, transaction counts, category percentages, highlights, and an uncategorized total.
- View period-based analytics by category, account, label, and payment method, including totals, transaction counts, averages, percentages, charts, and reliable highlights.
- Compare two selected periods and review monthly income, expenses, balances, transaction counts, category changes, and historical insights.
- Use account initial balances plus selected-period activity when calculating report account balances; show unassigned accounts, unlabeled expenses, and unspecified payment methods explicitly.
- Interpret label totals as non-exclusive because a transaction with multiple labels contributes to each associated label.
- Use a responsive dark interface with shared CSS variables.

Transactions, categories, accounts, and labels are stored in the current browser's `localStorage`; balances are recalculated when the application loads. The global balance does not include account initial balances.

## Technology and Repository Status

- Frontend: HTML, CSS, browser JavaScript ES Modules.
- Backend: Python directory and module scaffolding only; the tracked backend source files are currently empty.
- Persistence: browser `localStorage` only; no database is configured or connected.
- Testing: Node's built-in test runner is configured through the root `package.json`; no third-party test dependency is required. The configured suite covers models and storage services. `frontend/package.json` marks frontend modules as ES Modules.

The backend filenames outline planned areas such as configuration, security, database access, models, repositories, routers, and services. They do not yet provide working backend functionality or a defined API contract.

## Run the Current Frontend

1. Clone the repository and open it in your editor.
2. Serve the `frontend/` directory with a local static HTTP server.
3. Open `/public/index.html` through that server.

For example, run `python -m http.server 4173 --directory frontend` from the repository root and open `http://localhost:4173/public/index.html`.
An HTTP server is needed for browser ES Module loading. No backend server command is currently available.

## Tests

Run the frontend business-rule and storage tests from the repository root:

```sh
npm test
```

The suite uses Node's built-in `node:test` runner and does not require installing test dependencies. Tests use an in-memory localStorage mock and do not modify browser data.
On Windows PowerShell with script execution restricted, use `npm.cmd test`.

## Documentation

- [Architecture](docs/architecture.md)
- [Project structure](docs/PROJECT_STRUCTURE.md)
- [API status](docs/API.md)
- [Data model](docs/DATA_MODEL.md)
- [Database status](docs/DATABASE.md)
- [Code style](docs/CODE_STYLE.md)
- [Contributing](docs/CONTRIBUTING.md)
- [Roadmap](docs/ROADMAP.md)

## License

See [LICENSE](LICENSE) for usage, distribution, and modification permissions.