import assert from "node:assert/strict";
import test from "node:test";
import {
    createLabel,
    isLabelInUse,
    isLabelNameAvailable,
    isValidLabelColor,
    isValidLabelName,
    removeLabel,
    updateLabel
} from "../../../frontend/src/features/labels/models/labelModel.js";

test("creates labels with unique IDs, trimmed names, and colors", () => {
    const first = createLabel([], "  Monthly  ", "#3b82f6");
    const second = createLabel([], "Family", "#10b981");

    assert.equal(typeof first.id, "string");
    assert.notEqual(first.id, "");
    assert.notEqual(first.id, second.id);
    assert.deepEqual(
        { name: first.name, color: first.color },
        { name: "Monthly", color: "#3b82f6" }
    );
});

test("validates label names and colors and rejects duplicate names", () => {
    const labels = [{ id: "monthly", name: "Monthly", color: "#3b82f6" }];

    assert.equal(isValidLabelName("Family"), true);
    assert.equal(isValidLabelName("  "), false);
    assert.equal(isValidLabelColor("#10b981"), true);
    assert.equal(isValidLabelColor("blue"), false);
    assert.equal(isLabelNameAvailable(labels, "family"), true);
    assert.equal(isLabelNameAvailable(labels, " MONTHLY "), false);
    assert.equal(isLabelNameAvailable(labels, "monthly", "monthly"), true);
    assert.equal(createLabel(labels, "monthly", "#10b981"), null);
});

test("updates labels without changing their IDs and removes definitions only", () => {
    const labels = [{ id: "monthly", name: "Monthly", color: "#3b82f6" }];
    const transactions = [{
        id: "expense",
        labelIds: ["monthly"]
    }];

    assert.deepEqual(
        updateLabel(labels, "monthly", "Recurring", "#10b981"),
        { id: "monthly", name: "Recurring", color: "#10b981" }
    );
    assert.equal(isLabelInUse(transactions, "monthly"), true);
    assert.equal(removeLabel(labels, "monthly").id, "monthly");
    assert.deepEqual(transactions, [{ id: "expense", labelIds: ["monthly"] }]);
    assert.equal(removeLabel(labels, "missing"), null);
});
