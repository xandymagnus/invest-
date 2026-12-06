import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import {
    createTransaction,
    removeTransaction,
    updateTransaction
} from "../../../frontend/src/features/transactions/models/transactionModel.js";
import {
    loadTransactions,
    saveTransactions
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
        createTransaction("expense", "12/5/2026", 25)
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

test("ignores invalid and duplicate stored transactions", () => {
    const valid = {
        id: "income-1",
        type: "income",
        date: "12/5/2026",
        value: 100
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
