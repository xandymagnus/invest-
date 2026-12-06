import assert from "node:assert/strict";
import test from "node:test";
import { calculate } from "../../../frontend/src/features/transactions/models/balanceModel.js";

test("calculates zero for an empty transaction collection", () => {
    assert.equal(calculate([]), 0);
});

test("calculates a balance with income only", () => {
    assert.equal(calculate([
        { type: "income", value: 100 },
        { type: "income", value: 50 }
    ]), 150);
});

test("calculates a negative balance with expenses only", () => {
    assert.equal(calculate([
        { type: "expense", value: 30 },
        { type: "expense", value: 20 }
    ]), -50);
});

test("subtracts expenses from total income", () => {
    assert.equal(calculate([
        { type: "income", value: 150 },
        { type: "income", value: 50 },
        { type: "expense", value: 30 },
        { type: "expense", value: 20 }
    ]), 150);
});

test("calculates a zero balance when income equals expenses", () => {
    assert.equal(calculate([
        { type: "income", value: 75 },
        { type: "expense", value: 75 }
    ]), 0);
});

test("calculates a negative balance when expenses exceed income", () => {
    assert.equal(calculate([
        { type: "income", value: 20 },
        { type: "expense", value: 50 }
    ]), -30);
});