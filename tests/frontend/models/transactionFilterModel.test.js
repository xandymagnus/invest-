import assert from "node:assert/strict";
import test from "node:test";
import { filterTransactions } from "../../../frontend/src/features/search/models/transactionFilterModel.js";

const transactions = [
    {
        id: "matching",
        type: "expense",
        date: "2026-04-15",
        value: 45,
        description: "Market groceries",
        paymentMethod: "credit_card",
        categoryId: "food",
        accountId: "checking",
        labelIds: ["essential", "monthly"]
    },
    {
        id: "other-expense",
        type: "expense",
        date: "2026-04-14",
        value: 100,
        description: "Rent",
        paymentMethod: "bank_transfer",
        categoryId: "housing",
        accountId: "savings",
        labelIds: ["monthly"]
    },
    {
        id: "income",
        type: "income",
        date: "2026-04-15",
        value: 45,
        description: "Market refund",
        paymentMethod: "credit_card",
        categoryId: "food",
        accountId: "checking",
        labelIds: ["essential"]
    },
    {
        id: "unassigned",
        type: "expense",
        date: "2026-04-15",
        value: 25,
        description: "Coffee",
        paymentMethod: "cash",
        categoryId: null,
        accountId: null,
        labelIds: []
    }
];

test("combines date, type, associations, method, value, and description filters", () => {
    const result = filterTransactions(transactions, {
        startDate: "2026-04-15",
        endDate: "2026-04-15",
        type: "expense",
        accountIds: ["checking"],
        categoryId: "food",
        labelIds: ["essential"],
        paymentMethod: "credit_card",
        minValue: 45,
        maxValue: 45,
        description: "MARKET"
    });

    assert.deepEqual(result.map(transaction => transaction.id), ["matching"]);
});

test("matches any selected account or label and supports unassigned associations", () => {
    const result = filterTransactions(transactions, {
        accountIds: ["savings"],
        includeUnassignedAccount: true,
        labelIds: ["monthly", "missing"]
    });

    assert.deepEqual(
        result.map(transaction => transaction.id),
        ["other-expense"]
    );
    assert.deepEqual(
        filterTransactions(transactions, { includeUnassignedAccount: true })
            .map(transaction => transaction.id),
        ["unassigned"]
    );
    assert.deepEqual(
        filterTransactions(transactions, { includeUncategorized: true })
            .map(transaction => transaction.id),
        ["unassigned"]
    );
});

test("returns a filtered copy without changing the source collection", () => {
    const originalTransactions = [...transactions];
    const result = filterTransactions(transactions, { type: "income" });

    assert.notEqual(result, transactions);
    assert.deepEqual(result.map(transaction => transaction.id), ["income"]);
    assert.deepEqual(transactions, originalTransactions);
    assert.equal(transactions[0], originalTransactions[0]);
});
