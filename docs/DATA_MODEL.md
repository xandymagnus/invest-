# Data Model

## Implemented Frontend Data

The only implemented domain object is a transaction created in `frontend/src/features/transactions/models/transactionModel.js`:

```javascript
{
    type: "income",
    date: "12/5/2026",
    value: 150
}
```

| Property | Type | Meaning |
|---|---|---|
| `type` | `"income"` or `"expense"` | Transaction classification. |
| `date` | `string` | Local date, formatted as `M/D/YYYY`. |
| `value` | `number` | Amount greater than zero and at most `1,000,000,000`. |

No identifier, description, category, account, label, or persistence metadata is currently attached to this object. The view copies `type`, `date`, and `value` onto HTML table-row `dataset` fields for editing.

## Balance

The `calculate()` generator starts from zero and updates using:

```text
new balance = previous balance + income - expense
```

The controller sends income and expense values into the generator when creating transactions. When editing, it computes the signed difference based on the row's type and applies that difference to the generator.

## Validation and Date

- `isValidTransactionValue(value)` accepts values satisfying `value > 0 && value <= 1e9`.
- `getCurrentDate()` uses the browser's local date and returns `M/D/YYYY`.

## Backend Domain Scaffold

The backend has empty files named `account.py`, `category.py`, `label.py`, and `transaction.py`. These names indicate planned entities only. No Python model classes, fields, relationships, validation rules, or serialization formats have been defined.

## Runtime and Persistence

Frontend transaction rows live in the DOM, and balance lives in the generator's memory. Reloading clears both. No API payload, database schema, or browser storage format is currently implemented.
