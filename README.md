# Invest+

Invest+ is a personal finance dashboard for recording income and expenses in the browser. The current implementation provides transaction entry, balance calculation, table rendering, and transaction amount editing.

## Implemented Features

- Add income and expense transactions.
- Validate amounts above zero and up to `1,000,000,000`.
- Display transactions in a responsive table.
- Show each transaction's type, amount, date, and edit action.
- Calculate the accumulated balance in memory.
- Edit a transaction amount and recalculate the balance.
- Use a dark, responsive dashboard interface.
- Centralize theme and spacing values in CSS variables.

## Technology Stack

- HTML5
- CSS3
- JavaScript ES Modules
- Browser DOM APIs

The project currently has no running backend or database. It is a client-side application in the browser and does not persist data after a page reload.

## Project Layout

- `frontend/public/` contains the HTML entry page and public assets.
- `frontend/src/app/` contains application startup and routing code.
- `frontend/src/features/` contains feature-oriented MVC modules.
- `frontend/src/services/` contains API and storage service placeholders.
- `frontend/src/shared/` contains shared styles and utilities.
- `tests/frontend/` contains frontend test files.
- `docs/` contains technical and contribution documentation.

## Getting Started

1. Clone the repository.
2. Open the repository in Visual Studio Code.
3. Start a local static server for `frontend/public/`.
4. Open `frontend/public/index.html` through that server.

For example, with the VS Code Live Server extension, open `frontend/public/index.html` and select **Open with Live Server**. A local HTTP server is required because the application loads JavaScript with ES Modules.

## Current Limitations

- Transactions exist only in memory.
- No API or database integration is active.
- No transaction deletion or category/account/label persistence exists yet.
- The application has no package scripts or build step.
- Several feature and service files are scaffolding placeholders and do not contain implementation.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Project structure](docs/PROJECT_STRUCTURE.md)
- [API](docs/API.md)
- [Data model](docs/DATA_MODEL.md)
- [Database](docs/DATABASE.md)
- [Code style](docs/CODE_STYLE.md)
- [Contributing](docs/CONTRIBUTING.md)
- [Roadmap](docs/ROADMAP.md)

## License

See [LICENSE](LICENSE) for usage, distribution, and modification permissions.