# Data Model

## Implemented Frontend Data

The only implemented domain object is a transaction created in `frontend/src/features/transactions/models/transactionModel.js`:

```javascript
{
    id: "unique-identifier",
    type: "income",
    date: "12/5/2026",
    value: 150
}
```

| Property | Type | Meaning |
|---|---|---|
| `id` | `string` | Unique transaction identifier. |
| `type` | `"income"` or `"expense"` | Transaction classification. |
| `date` | `string` | Local date, formatted as `M/D/YYYY`. |
| `value` | `number` | Amount greater than zero and at most `1,000,000,000`. |

No description, category, account, or label is currently attached to this object. The view copies the ID and transaction fields onto HTML table-row `dataset` fields for editing and deletion.

## Balance

The `calculate(transactions)` function calculates the current balance from the transaction collection:

```text
new balance = previous balance + income - expense
```

Income values are added and expense values subtracted. The balance is recalculated after each registration, edit, deletion, and application load.

## Validation and Date

- `isValidTransactionValue(value)` accepts values satisfying `value > 0 && value <= 1e9`.
- `getCurrentDate()` uses the browser's local date and returns `M/D/YYYY`.

## Backend Domain Scaffold

The backend has empty files named `account.py`, `category.py`, `label.py`, and `transaction.py`. These names indicate planned entities only. No Python model classes, fields, relationships, validation rules, or serialization formats have been defined.

## Runtime and Persistence

The controller's in-memory transaction collection is the runtime source of truth. It is serialized to browser `localStorage` using the `investPlus.transactions.v1` key and restored on load. The balance is derived and is not stored. Invalid entries are ignored; malformed JSON is reported and loaded as an empty collection. No API payload or database schema is implemented.
