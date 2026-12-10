import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import {
    createTransaction,
    removeTransaction,
    updateTransaction
} from "../../../frontend/src/features/transactions/models/transactionModel.js";
import {
    loadTransactions,
    saveTransactions,
    loadCategories,
    saveCategories,
    loadLabels,
    saveLabels,
    loadAccounts,
    saveAccounts
} from "../../../frontend/src/services/storageService.js";

const storageKey = "investPlus.transactions.v1";
const storedValues = new Map();
let originalLocalStorageDescriptor;

beforeEach(() => {
    storedValues.clear();
    originalLocalStorageDescriptor = Object.getOwnPropertyDescriptor(
        globalThis,
        "localStorage"
    );
    Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        value: {
            getItem(key) {
                return storedValues.has(key) ? storedValues.get(key) : null;
            },
            setItem(key, value) {
                storedValues.set(key, value);
            }
        }
    });
});

afterEach(() => {
    if (originalLocalStorageDescriptor) {
        Object.defineProperty(
            globalThis,
            "localStorage",
            originalLocalStorageDescriptor
        );
    } else {
        delete globalThis.localStorage;
    }
});

test("loads an empty collection when no transactions are stored", () => {
    assert.deepEqual(loadTransactions(), []);
});

test("saves and restores transactions", () => {
    const transactions = [
        createTransaction("income", "12/5/2026", 150),
        createTransaction("expense", "12/5/2026", 25, "food")
    ];

    assert.equal(saveTransactions(transactions), true);
    assert.deepEqual(loadTransactions(), transactions);
});

test("persists transaction descriptions and payment methods", () => {
    const transaction = createTransaction(
        "expense",
        "2026-12-05",
        150,
        "food",
        "checking",
        ["monthly"],
        "Supermarket purchase",
        "credit_card"
    );

    assert.equal(saveTransactions([transaction]), true);
    assert.deepEqual(loadTransactions(), [transaction]);
});

test("persists transaction account associations", () => {
    const transaction = createTransaction(
        "expense",
        "12/5/2026",
        25,
        "food",
        "checking"
    );

    saveTransactions([transaction]);

    assert.deepEqual(loadTransactions(), [transaction]);
});

test("persists transaction edits and deletions", () => {
    const transactions = [
        createTransaction("income", "12/5/2026", 150),
        createTransaction("expense", "12/5/2026", 25)
    ];
    saveTransactions(transactions);

    const restored = loadTransactions();
    updateTransaction(restored, restored[0].id, 200);
    saveTransactions(restored);
    assert.equal(loadTransactions()[0].value, 200);

    removeTransaction(restored, restored[1].id);
    saveTransactions(restored);
    assert.deepEqual(loadTransactions(), [restored[0]]);
});

test("handles malformed JSON without throwing", () => {
    storedValues.set(storageKey, "{invalid");
    const originalWarn = console.warn;
    console.warn = () => {};

    try {
        assert.deepEqual(loadTransactions(), []);
    } finally {
        console.warn = originalWarn;
    }
});

test("normalizes legacy dates and supplies optional transaction defaults", () => {
    storedValues.set(storageKey, JSON.stringify([
        { id: "legacy", type: "income", date: "12/5/2026", value: 100 }
    ]));

    assert.deepEqual(loadTransactions(), [
        {
            id: "legacy",
            type: "income",
            date: "2026-12-05",
            value: 100,
            description: "",
            paymentMethod: null,
            categoryId: null,
            accountId: null,
            labelIds: []
        }
    ]);
    assert.equal(
        JSON.parse(storedValues.get(storageKey))[0].date,
        "2026-12-05"
    );
});

test("ignores invalid and duplicate stored transactions", () => {
    const valid = {
        id: "income-1",
        type: "income",
        date: "2026-12-05",
        value: 100,
        description: "",
        paymentMethod: null,
        categoryId: null,
        accountId: null,
        labelIds: []
    };
    storedValues.set(storageKey, JSON.stringify([
        valid,
        valid,
        { ...valid, id: "string-value", value: "100" },
        { ...valid, id: "invalid-value", value: 0 },
        null
    ]));
    const originalWarn = console.warn;
    console.warn = () => {};

    try {
        assert.deepEqual(loadTransactions(), [valid]);
    } finally {
        console.warn = originalWarn;
    }
});

test("saves and restores category data", () => {
    const categories = [
        { id: "food", name: "Food", color: "#10b981" }
    ];

    assert.equal(saveCategories(categories), true);
    assert.deepEqual(loadCategories(), categories);
});

test("loads an empty category collection when none are stored", () => {
    assert.deepEqual(loadCategories(), []);
});

test("handles malformed category JSON without throwing", () => {
    storedValues.set("investPlus.categories.v1", "{invalid");
    const originalWarn = console.warn;
    console.warn = () => {};

    try {
        assert.deepEqual(loadCategories(), []);
    } finally {
        console.warn = originalWarn;
    }
});

test("ignores invalid and duplicate saved categories", () => {
    const valid = { id: "food", name: "Food", color: "#10b981" };
    storedValues.set("investPlus.categories.v1", JSON.stringify([
        valid,
        valid,
        { id: "invalid-color", name: "Travel", color: "blue" },
        { id: "duplicate-name", name: "food", color: "#0000ff" }
    ]));
    const originalWarn = console.warn;
    console.warn = () => {};

    try {
        assert.deepEqual(loadCategories(), [valid]);
    } finally {
        console.warn = originalWarn;
    }
});

test("saves and restores accounts", () => {
    const accounts = [{
        id: "checking",
        name: "Checking",
        type: "checking",
        initialBalance: 500,
        color: "#8a05be"
    }];

    assert.equal(saveAccounts(accounts), true);
    assert.deepEqual(loadAccounts(), accounts);
});

test("loads an empty account collection when none are stored", () => {
    assert.deepEqual(loadAccounts(), []);
});

test("ignores invalid and duplicate saved accounts", () => {
    const valid = {
        id: "checking",
        name: "Checking",
        type: "checking",
        initialBalance: 500,
        color: "#8a05be"
    };
    storedValues.set("investPlus.accounts.v1", JSON.stringify([
        valid,
        valid,
        { ...valid, id: "bad-type", name: "Wallet", type: "bank" },
        { ...valid, id: "duplicate-name", name: " checking " }
    ]));
    const originalWarn = console.warn;
    console.warn = () => {};

    try {
        assert.deepEqual(loadAccounts(), [valid]);
    } finally {
        console.warn = originalWarn;
    }
});

test("loads legacy transactions without an account as unassigned", () => {
    storedValues.set(storageKey, JSON.stringify([
        { id: "legacy", type: "income", date: "12/5/2026", value: 100 }
    ]));

    assert.deepEqual(loadTransactions(), [{
        id: "legacy",
        type: "income",
        date: "2026-12-05",
        value: 100,
        description: "",
        paymentMethod: null,
        categoryId: null,
        accountId: null,
        labelIds: []
    }]);
});

test("persists label definitions and transaction label associations", () => {
    const labels = [
        { id: "monthly", name: "Monthly", color: "#3b82f6" },
        { id: "family", name: "Family", color: "#10b981" }
    ];
    const transaction = createTransaction(
        "expense",
        "12/5/2026",
        25,
        null,
        null,
        ["monthly", "family"]
    );

    assert.equal(saveLabels(labels), true);
    assert.equal(saveTransactions([transaction]), true);
    assert.deepEqual(loadLabels(), labels);
    assert.deepEqual(loadTransactions(), [transaction]);
});

test("loads legacy transactions without labels as having no label associations", () => {
    storedValues.set(storageKey, JSON.stringify([
        { id: "legacy", type: "income", date: "12/5/2026", value: 100 }
    ]));

    assert.deepEqual(loadTransactions(), [{
        id: "legacy",
        type: "income",
        date: "2026-12-05",
        value: 100,
        description: "",
        paymentMethod: null,
        categoryId: null,
        accountId: null,
        labelIds: []
    }]);
});

test("preserves transactions while discarding malformed label associations", () => {
    storedValues.set(storageKey, JSON.stringify([
        {
            id: "legacy",
            type: "expense",
            date: "12/5/2026",
            value: 25,
            labelIds: ["monthly", "monthly", null, ""]
        }
    ]));
    const originalWarn = console.warn;
    console.warn = () => {};

    try {
        assert.deepEqual(loadTransactions(), [{
            id: "legacy",
            type: "expense",
            date: "2026-12-05",
            value: 25,
            description: "",
            paymentMethod: null,
            categoryId: null,
            accountId: null,
            labelIds: ["monthly"]
        }]);
    } finally {
        console.warn = originalWarn;
    }
});

test("ignores invalid and duplicate saved labels", () => {
    const valid = { id: "monthly", name: "Monthly", color: "#3b82f6" };
    storedValues.set("investPlus.labels.v1", JSON.stringify([
        valid,
        valid,
        { id: "invalid-color", name: "Family", color: "blue" },
        { id: "duplicate-name", name: " monthly ", color: "#10b981" }
    ]));
    const originalWarn = console.warn;
    console.warn = () => {};

    try {
        assert.deepEqual(loadLabels(), [valid]);
    } finally {
        console.warn = originalWarn;
    }
});
