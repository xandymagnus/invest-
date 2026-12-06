# Database

## Status

No database engine, schema, migration, or connection is currently configured. `backend/app/database/database.py` and `session.py` exist but are empty; no database package or connection settings are declared.

Backend files named `repositories/account_repository.py` and `transaction_repository.py` are also empty and do not access storage.

On the frontend, transactions and categories are persisted in browser `localStorage` under `investPlus.transactions.v1` and `investPlus.categories.v1`. Transaction category associations store category IDs. The balance is derived from the loaded collection and is not stored. This is not a database integration.

## Configuration Placeholders

- Root `.env.example` is empty.
- `backend/tests/.env.example` is empty.
- `backend/app/core/config.py` is empty.
- `frontend/src/services/storageService.js` reads and writes transaction data using browser `localStorage`; it does not connect to a database.

These files do not define database environment variables, secrets, schema, or connection settings.

## Before Database Implementation

Define and document the selected engine, schema, migrations, connection configuration, transaction lifecycle, and data consistency rules before describing the database as available.
