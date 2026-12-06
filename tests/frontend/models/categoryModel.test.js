import assert from "node:assert/strict";
import test from "node:test";
import {
    createCategory,
    isCategoryInUse,
    isCategoryNameAvailable,
    isValidCategoryColor,
    isValidCategoryName,
    removeCategory,
    updateCategory
} from "../../../frontend/src/features/categories/models/categoryModel.js";

test("creates a category with a unique ID, trimmed name, and color", () => {
    const category = createCategory([], "  Food  ", "#10b981");
    const anotherCategory = createCategory([], "Travel", "#0000ff");

    assert.equal(typeof category.id, "string");
    assert.notEqual(category.id, "");
    assert.notEqual(category.id, anotherCategory.id);
    assert.deepEqual(
        { name: category.name, color: category.color },
        { name: "Food", color: "#10b981" }
    );
});

test("validates category names and colors", () => {
    assert.equal(isValidCategoryName("Food"), true);
    assert.equal(isValidCategoryName("  "), false);
    assert.equal(isValidCategoryColor("#10b981"), true);
    assert.equal(isValidCategoryColor("green"), false);
    assert.equal(createCategory([], "", "#10b981"), null);
    assert.equal(createCategory([], "Food", "#xyz"), null);
});

test("prevents duplicate names while allowing the category being edited", () => {
    const categories = [
        { id: "food", name: "Food", color: "#10b981" }
    ];

    assert.equal(isCategoryNameAvailable(categories, "FOOD"), false);
    assert.equal(isCategoryNameAvailable(categories, " food ", "food"), true);
    assert.equal(createCategory(categories, "food", "#10b981"), null);
});

test("updates a category without changing its ID", () => {
    const categories = [
        { id: "food", name: "Food", color: "#10b981" }
    ];

    const updated = updateCategory(categories, "food", "Meals", "#ff0000");

    assert.deepEqual(updated, {
        id: "food",
        name: "Meals",
        color: "#ff0000"
    });
});

test("blocks deletion while a transaction references the category", () => {
    const categories = [
        { id: "food", name: "Food", color: "#10b981" },
        { id: "travel", name: "Travel", color: "#0000ff" }
    ];
    const transactions = [
        { id: "expense", type: "expense", value: 20, categoryId: "food" }
    ];

    assert.equal(isCategoryInUse(transactions, "food"), true);
    assert.equal(removeCategory(categories, "food", transactions), null);
    assert.deepEqual(categories.map(category => category.id), ["food", "travel"]);

    transactions[0].categoryId = null;
    assert.equal(removeCategory(categories, "food", transactions).id, "food");
    assert.deepEqual(categories.map(category => category.id), ["travel"]);
});
