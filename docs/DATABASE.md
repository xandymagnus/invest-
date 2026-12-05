# Database

## Status

No database engine, schema, migration, or connection is currently configured. `backend/app/database/database.py` and `session.py` exist but are empty; no database package or connection settings are declared.

Backend files named `repositories/account_repository.py` and `transaction_repository.py` are also empty and do not access storage.

On the frontend, transaction rows exist only in the DOM and the calculated balance exists only in memory. Reloading the page clears the current data.

## Configuration Placeholders

- Root `.env.example` is empty.
- `backend/tests/.env.example` is empty.
- `backend/app/core/config.py` is empty.
- `frontend/src/services/storageService.js` is empty.

These files do not currently define environment variables, secrets, persistence settings, or local storage behavior.

## Before Database Implementation

Define and document the selected engine, schema, migrations, connection configuration, transaction lifecycle, and data consistency rules before describing the database as available.
