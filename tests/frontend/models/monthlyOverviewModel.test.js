import assert from "node:assert/strict";
import test from "node:test";
import {
    calculateMonthlyOverview,
    getCurrentMonth,
    normalizeMonth,
    shiftMonth
} from "../../../frontend/src/features/transactions/models/monthlyOverviewModel.js";

test("normalizes and validates month values", () => {
    assert.equal(normalizeMonth("2026-12"), "2026-12");
    assert.equal(normalizeMonth("2026-13"), null);
    assert.equal(normalizeMonth("2026-2"), null);
    assert.equal(normalizeMonth("December 2026"), null);
});

test("gets the current month and navigates across year boundaries", () => {
    assert.equal(getCurrentMonth(new Date(2026, 11, 15)), "2026-12");
    assert.equal(shiftMonth("2026-12", 1), "2027-01");
    assert.equal(shiftMonth("2027-01", -1), "2026-12");
});

test("calculates monthly totals and transaction count", () => {
    const transactions = [
        { type: "income", date: "2026-12-01", value: 1000 },
        { type: "expense", date: "2026-12-15", value: 250 },
        { type: "expense", date: "2026-12-31", value: 100 },
        { type: "income", date: "2026-11-30", value: 5000 },
        { type: "expense", date: "2027-01-01", value: 500 }
    ];

    assert.deepEqual(
        calculateMonthlyOverview(transactions, "2026-12"),
        {
            income: 1000,
            expenses: 350,
            balance: 650,
            transactionCount: 3
        }
    );
});

test("returns zero values for a month without transactions", () => {
    assert.deepEqual(
        calculateMonthlyOverview([
            { type: "income", date: "2026-12-01", value: 100 }
        ], "2027-02"),
        {
            income: 0,
            expenses: 0,
            balance: 0,
            transactionCount: 0
        }
    );
});

test("ignores invalid dates and transaction types", () => {
    assert.deepEqual(
        calculateMonthlyOverview([
            { type: "income", date: "2026-02-30", value: 100 },
            { type: "other", date: "2026-12-01", value: 100 },
            { type: "expense", date: "12/5/2026", value: 25 }
        ], "2026-12"),
        {
            income: 0,
            expenses: 25,
            balance: -25,
            transactionCount: 1
        }
    );
});
