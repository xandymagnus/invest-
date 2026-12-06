# Invest+

Invest+ is a personal-finance project with a browser-based dashboard and an emerging backend structure. The frontend supports recording, editing, and deleting income and expenses, with transactions persisted in the browser and the balance calculated from the current transaction list.

## Current Functionality

- Add income and expense entries from the dashboard.
- Reject amounts outside the range `(0, 1,000,000,000]`.
- Show transaction type, amount, date, and transaction actions in a table.
- Edit or delete individual transactions.
- Persist transactions in browser `localStorage` and restore them on reload.
- Calculate and update the balance from the current transaction list.
- Use a responsive dark interface with shared CSS variables.

Transactions are stored in the current browser's `localStorage`; the balance is recalculated from those transactions when the application loads.

## Technology and Repository Status

- Frontend: HTML, CSS, browser JavaScript ES Modules.
- Backend: Python directory and module scaffolding only; the tracked backend source files are currently empty.
- Persistence: browser `localStorage` only; no database is configured or connected.
- Dependencies and scripts: `frontend/package.json`, `backend/tests/requirements.txt`, and the environment example files are empty. No install, build, server, or test command is configured by the project.

The backend filenames outline planned areas such as configuration, security, database access, models, repositories, routers, and services. They do not yet provide working backend functionality or a defined API contract.

## Run the Current Frontend

1. Clone the repository and open it in your editor.
2. Serve the `frontend/` directory with a local static HTTP server.
3. Open `/public/index.html` through that server.

For example, run `python -m http.server 4173 --directory frontend` from the repository root and open `http://localhost:4173/public/index.html`.
An HTTP server is needed for browser ES Module loading. No backend server command is currently available.

## Tests

Test paths are present under `tests/frontend/` and `backend/tests/`, but the checked-in test files and backend requirements file are empty. There is no configured test runner or project test command at this time.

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