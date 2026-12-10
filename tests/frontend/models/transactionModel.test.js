import assert from "node:assert/strict";
import test from "node:test";
import {
    createTransaction,
    isValidPaymentMethod,
    normalizeTransactionDate,
    isValidTransactionValue,
    removeTransaction,
    updateTransaction
} from "../../../frontend/src/features/transactions/models/transactionModel.js";

test("creates a transaction with an ID and the expected fields", () => {
    const transaction = createTransaction("income", "12/5/2026", 150);

    assert.equal(typeof transaction.id, "string");
    assert.notEqual(transaction.id, "");
    assert.deepEqual(
        Object.keys(transaction),
        [
            "id",
            "type",
            "date",
            "value",
            "description",
            "paymentMethod",
            "categoryId",
            "accountId",
            "labelIds"
        ]
    );
    assert.equal(transaction.type, "income");
    assert.equal(transaction.date, "2026-12-05");
    assert.equal(transaction.value, 150);
    assert.equal(transaction.description, "");
    assert.equal(transaction.paymentMethod, "other");
    assert.equal(transaction.categoryId, null);
    assert.equal(transaction.accountId, null);
    assert.deepEqual(transaction.labelIds, []);
});

test("creates and updates transaction details without changing associations", () => {
    const transaction = createTransaction(
        "expense",
        "12/5/2026",
        150,
        "food",
        "checking",
        ["monthly"],
        "Supermarket purchase",
        "credit_card"
    );
    const transactions = [transaction];

    updateTransaction(
        transactions,
        transaction.id,
        150,
        "food",
        "checking",
        ["monthly"],
        "Groceries",
        "2026-12-06",
        "pix"
    );

    assert.equal(transaction.date, "2026-12-06");
    assert.equal(transaction.description, "Groceries");
    assert.equal(transaction.paymentMethod, "pix");
    assert.equal(transaction.categoryId, "food");
    assert.equal(transaction.accountId, "checking");
    assert.deepEqual(transaction.labelIds, ["monthly"]);
});

test("normalizes valid dates and rejects invalid dates and payment methods", () => {
    assert.equal(normalizeTransactionDate("12/5/2026"), "2026-12-05");
    assert.equal(normalizeTransactionDate("2026-02-29"), null);
    assert.equal(normalizeTransactionDate("2024-02-29"), "2024-02-29");
    assert.equal(isValidPaymentMethod("credit_card"), true);
    assert.equal(isValidPaymentMethod("credit"), false);
});

test("generates a different ID for each transaction", () => {
    const first = createTransaction("income", "12/5/2026", 10);
    const second = createTransaction("expense", "12/5/2026", 10);

    assert.notEqual(first.id, second.id);
});

test("accepts only finite numeric values in the allowed range", () => {
    assert.equal(isValidTransactionValue(Number.MIN_VALUE), true);
    assert.equal(isValidTransactionValue(1e9), true);

    for (const value of [0, -1, 1e9 + 1, NaN, Infinity, "100"]) {
        assert.equal(isValidTransactionValue(value), false);
    }
});

test("updates only the transaction matching the ID", () => {
    const transactions = [
        {
            id: "income-1",
            type: "income",
            date: "12/5/2026",
            value: 100,
            categoryId: "food",
            accountId: "checking"
        },
        {
            id: "expense-1",
            type: "expense",
            date: "12/5/2026",
            value: 25,
            categoryId: null,
            accountId: null,
            accountId: null
        }
    ];

    const updated = updateTransaction(transactions, "income-1", 125);

    assert.equal(updated, transactions[0]);
    assert.deepEqual(transactions, [
        {
            id: "income-1",
            type: "income",
            date: "12/5/2026",
            value: 125,
            categoryId: "food",
            accountId: "checking"
        },
        {
            id: "expense-1",
            type: "expense",
            date: "12/5/2026",
            value: 25,
            categoryId: null,
            accountId: null
        }
    ]);
});

test("rejects invalid updates without changing the collection", () => {
    const transactions = [
        {
            id: "income-1",
            type: "income",
            date: "12/5/2026",
            value: 100,
            categoryId: null,
            accountId: null
        }
    ];

    assert.equal(updateTransaction(transactions, "income-1", 0), null);
    assert.equal(updateTransaction(transactions, "missing", 50), null);
    assert.equal(transactions[0].value, 100);
});

test("updates a transaction category without changing its other fields", () => {
    const transactions = [
        {
            id: "expense-1",
            type: "expense",
            date: "12/5/2026",
            value: 25,
            categoryId: "old-category",
            accountId: null
        }
    ];

    updateTransaction(transactions, "expense-1", 30, "new-category");

    assert.deepEqual(transactions[0], {
        id: "expense-1",
        type: "expense",
        date: "12/5/2026",
        value: 30,
        categoryId: "new-category",
        accountId: null
    });
});

test("updates an account association while preserving it when omitted", () => {
    const transactions = [{
        id: "expense-1",
        type: "expense",
        date: "12/5/2026",
        value: 25,
        categoryId: null,
        accountId: "checking"
    }];

    updateTransaction(transactions, "expense-1", 30);
    assert.equal(transactions[0].accountId, "checking");

    updateTransaction(transactions, "expense-1", 30, null, "savings");
    assert.equal(transactions[0].accountId, "savings");

    updateTransaction(transactions, "expense-1", 30, null, null);
    assert.equal(transactions[0].accountId, null);
});

test("creates and updates multiple label associations without replacing omitted labels", () => {
    const transaction = createTransaction(
        "expense",
        "12/5/2026",
        25,
        null,
        null,
        ["monthly", "family"]
    );
    const transactions = [transaction];

    updateTransaction(transactions, transaction.id, 30);
    assert.deepEqual(transaction.labelIds, ["monthly", "family"]);

    updateTransaction(transactions, transaction.id, 30, null, null, ["essential"]);
    assert.deepEqual(transaction.labelIds, ["essential"]);
    assert.equal(
        updateTransaction(
            transactions,
            transaction.id,
            30,
            null,
            null,
            ["essential", "essential"]
        ),
        null
    );
    assert.deepEqual(transaction.labelIds, ["essential"]);
});

test("removes only the transaction matching the ID", () => {
    const transactions = [
        { id: "income-1", type: "income", date: "12/5/2026", value: 100 },
        { id: "expense-1", type: "expense", date: "12/5/2026", value: 25 },
        { id: "income-2", type: "income", date: "12/5/2026", value: 50 }
    ];

    const removed = removeTransaction(transactions, "expense-1");

    assert.equal(removed.id, "expense-1");
    assert.deepEqual(transactions.map(transaction => transaction.id), [
        "income-1",
        "income-2"
    ]);
    assert.equal(removeTransaction(transactions, "missing"), null);
});