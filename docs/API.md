# API

## Status

There is no running backend API or frontend network integration at present. The files under `backend/app/routers/` and the frontend API services are empty. No route paths, HTTP methods, request schemas, response schemas, authentication requirements, or status codes have been established.

## Planned Route Areas

The backend directory names the following intended route groups:

- `accounts.py`
- `categories.py`
- `labels.py`
- `reports.py`
- `transaction.py`

These filenames are not an API specification and do not imply that endpoints exist.

## Frontend Files

- `frontend/src/services/apiService.js` is empty.
- `frontend/src/features/transactions/services/transactionService.js` is empty.

The active transaction flow uses local JavaScript modules directly; it does not make HTTP requests. The current in-memory transaction object is:

```javascript
{
    id: "unique-identifier",
    type: "income",
    date: "2026-12-05",
    value: 150,
    description: "Supermarket purchase",
    paymentMethod: "credit_card",
    categoryId: "category-id",
    accountId: "account-id",
    labelIds: ["label-id"]
}
```

This object is an internal frontend shape, not a documented API request or response.
