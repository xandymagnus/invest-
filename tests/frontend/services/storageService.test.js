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
    saveCategories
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

test("loads legacy transactions without a category as uncategorized", () => {
    storedValues.set(storageKey, JSON.stringify([
        { id: "legacy", type: "income", date: "12/5/2026", value: 100 }
    ]));

    assert.deepEqual(loadTransactions(), [
        {
            id: "legacy",
            type: "income",
            date: "12/5/2026",
            value: 100,
            categoryId: null
        }
    ]);
});

test("ignores invalid and duplicate stored transactions", () => {
    const valid = {
        id: "income-1",
        type: "income",
        date: "12/5/2026",
        value: 100,
        categoryId: null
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
