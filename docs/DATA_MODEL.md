# Data Model

## Implemented Frontend Data

The frontend transaction object is created in `frontend/src/features/transactions/models/transactionModel.js`:

```javascript
{
    id: "unique-identifier",
    type: "income",
    date: "2026-12-05",
    value: 150,
    description: "Supermarket purchase",
    paymentMethod: "credit_card",
    categoryId: null,
    accountId: null,
    labelIds: []
}
```

| Property | Type | Meaning |
|---|---|---|
| `id` | `string` | Unique transaction identifier. |
| `type` | `"income"` or `"expense"` | Transaction classification. |
| `date` | `string` | Local calendar date formatted as `YYYY-MM-DD`; legacy `M/D/YYYY` values are normalized on load. |
| `value` | `number` | Amount greater than zero and at most `1,000,000,000`. |
| `description` | `string` | Optional description, up to 200 characters. |
| `paymentMethod` | `string` or `null` | `cash`, `debit_card`, `credit_card`, `pix`, `bank_transfer`, or `other`. Legacy transactions without a payment method use `null`. |
| `categoryId` | `string` or `null` | ID of the associated category, or `null` when uncategorized. |
| `accountId` | `string` or `null` | ID of the associated account, or `null` when unassigned. |
| `labelIds` | `string[]` | IDs of the associated labels; multiple labels are allowed. |

Financial accounts are stored separately and referenced by transaction ID:

```javascript
{
    id: "unique-account-id",
    name: "Checking",
    type: "checking",
    initialBalance: 500,
    color: "#8a05be"
}
```

Account types are `checking`, `savings`, `cash`, `wallet`, and `other`. Account names are non-empty and unique (case-insensitive); initial balances must be finite and non-negative. Each account balance is calculated as `initialBalance + linked income - linked expenses`. The global balance remains the net total of transactions and does not include initial account balances.

Category names and colors are stored once in category objects and referenced by transaction ID:

```javascript
{
    id: "unique-category-id",
    name: "Food",
    color: "#10b981"
}
```

Category names must be non-empty and unique (case-insensitive). Colors use six-digit hex notation. A category cannot be deleted while a transaction references its ID; transactions can be reassigned or set to uncategorized through the edit dialog. Deleting an account requires confirmation; linked transactions are preserved with `accountId: null`.

Labels are stored separately and referenced by ID:

```javascript
{
    id: "unique-label-id",
    name: "Monthly",
    color: "#3b82f6"
}
```

Label names must be non-empty and unique (case-insensitive); colors use six-digit hex notation. A transaction can have multiple labels. Deleting a label preserves linked transactions and removes only that label's ID from their `labelIds`.

The view copies transaction IDs and fields onto HTML table-row `dataset` fields for editing and deletion.

## Report Aggregation

Reports are derived from the stored transaction, category, account, and label collections; no report-specific persistence is added. All report sections use the same selected month or inclusive custom date range.

- Account income, expenses, transaction counts, and expense percentages are calculated for the selected period. Report account balance is `initialBalance + period income - period expenses`.
- Label expenses are attributed to every associated label. A transaction with multiple labels contributes to each label, so label totals may exceed the actual total expense.
- Payment-method statistics include income, expenses, transaction counts, and average transaction value.
- Missing or deleted account, label, and payment-method associations are grouped as `Unassigned`, `Unlabeled`, and `Unspecified`.

## Balance

The `calculate(transactions)` function calculates the current balance from the transaction collection:

```text
new balance = previous balance + income - expense
```

Income values are added and expense values subtracted. The balance is recalculated after each registration, edit, deletion, and application load.

## Validation and Date

- `isValidTransactionValue(value)` accepts values satisfying `value > 0 && value <= 1e9`.
- `getCurrentDate()` uses the browser's local date and returns `YYYY-MM-DD`.

## Backend Domain Scaffold

The backend has empty files named `account.py`, `category.py`, `label.py`, and `transaction.py`. These names indicate planned entities only. No Python model classes, fields, relationships, validation rules, or serialization formats have been defined.

## Runtime and Persistence

The browser application's transaction, category, account, and label collections are serialized to `localStorage` using the `investPlus.transactions.v1`, `investPlus.categories.v1`, `investPlus.accounts.v1`, and `investPlus.labels.v1` keys and restored on load. Balances are derived and are not stored. Legacy transactions without `description`, `paymentMethod`, `accountId`, or `labelIds` are loaded safely; references to unavailable accounts and labels are cleared. Legacy `M/D/YYYY` transaction dates are normalized to `YYYY-MM-DD`. Invalid entries are ignored; malformed JSON is reported and loaded as an empty collection. No API payload or database schema is implemented.
