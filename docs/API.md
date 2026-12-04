# API

## Current Status

Invest+ has no active backend API. The application performs all transaction operations directly in the browser.

## Frontend Service Placeholders

`frontend/src/services/apiService.js` exists but is empty. It is reserved for future HTTP communication and should not be assumed to expose endpoints or request functions.

`frontend/src/features/transactions/services/transactionService.js` also exists but is empty. At present, transaction logic is coordinated by `transactionController.js` and the transaction models.

## Local Module Interfaces

The implemented transaction interface is internal JavaScript, not an HTTP API:

```javascript
isValidTransactionValue(value)
createTransaction(type, date, value)
calculate()
initializeTransactionController()
```

The data shape passed between transaction modules is:

```javascript
{
    type: "income",
    date: "12/4/2026",
    value: 150
}
```

## Planned API Integration

Future backend integration may require endpoints for transactions, categories, accounts, labels, reports, and authentication. Those endpoints are not implemented and should not be documented as available.