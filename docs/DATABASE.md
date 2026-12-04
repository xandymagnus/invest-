# Database

## Current Status

Invest+ does not use a database.

The current balance and transaction rows exist only in JavaScript memory and the browser DOM. Browser reloads clear them.

## Existing Persistence Files

`frontend/src/services/storageService.js` is currently empty. It is reserved for future local persistence, but no browser storage operations are implemented.

The repository also contains no backend source code or database configuration.

## Future Storage Requirements

When persistence is implemented, it should define and document:

- Transaction identifiers.
- Transaction type, amount, date, category, account, and description.
- Balance recalculation and consistency rules.
- A migration strategy.
- Storage format and environment variables.
- Import/export and deletion behavior.

No schema is currently authoritative.