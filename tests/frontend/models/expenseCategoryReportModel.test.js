import assert from "node:assert/strict";
import test from "node:test";
import { calculateExpensesByCategory } from "../../../frontend/src/features/reports/models/expenseCategoryReportModel.js";

const categories = [
    { id: "food", name: "Food", color: "#10b981" },
    { id: "transport", name: "Transport", color: "#3b82f6" },
    { id: "entertainment", name: "Entertainment", color: "#f59e0b" }
];

test("groups monthly expenses by category and calculates percentages", () => {
    const transactions = [
        { type: "expense", date: "2026-12-01", value: 500, categoryId: "food" },
        { type: "expense", date: "2026-12-08", value: 200, categoryId: "transport" },
        { type: "expense", date: "2026-12-15", value: 150, categoryId: "entertainment" },
        { type: "expense", date: "2026-12-20", value: 150, categoryId: null },
        { type: "income", date: "2026-12-25", value: 5000, categoryId: "food" },
        { type: "expense", date: "2026-11-30", value: 500, categoryId: "food" }
    ];

    const report = calculateExpensesByCategory(
        transactions,
        categories,
        "2026-12"
    );

    assert.equal(report.totalExpenses, 1000);
    assert.equal(report.income, 5000);
    assert.equal(report.balance, 4000);
    assert.equal(report.transactionCount, 5);
    assert.equal(report.incomeTransactionCount, 1);
    assert.equal(report.expenseTransactionCount, 4);
    assert.equal(report.averageExpense, 250);
    assert.equal(report.highestExpense, 500);
    assert.equal(report.highestExpenseCategory.name, "Food");
    assert.equal(report.lowestExpenseCategory.name, "Entertainment");
    assert.equal(report.uncategorizedExpenses, 150);
    assert.deepEqual(
        report.categories.map(category => ({
            name: category.name,
            amount: category.amount,
            percentage: category.percentage,
            transactionCount: category.transactionCount
        })),
        [
            { name: "Food", amount: 500, percentage: 50, transactionCount: 1 },
            { name: "Transport", amount: 200, percentage: 20, transactionCount: 1 },
            { name: "Entertainment", amount: 150, percentage: 15, transactionCount: 1 },
            { name: "Uncategorized", amount: 150, percentage: 15, transactionCount: 1 }
        ]
    );
});

test("includes categories with no transactions and handles empty periods", () => {
    const report = calculateExpensesByCategory(
        [{ type: "expense", date: "2026-12-01", value: 100, categoryId: "food" }],
        categories,
        "2027-01"
    );

    assert.equal(report.totalExpenses, 0);
    assert.equal(report.averageExpense, 0);
    assert.equal(report.highestExpense, 0);
    assert.equal(report.highestExpenseCategory, null);
    assert.equal(report.lowestExpenseCategory, null);
    assert.deepEqual(
        report.categories.map(category => [
            category.name,
            category.amount,
            category.percentage
        ]),
        [
            ["Food", 0, 0],
            ["Transport", 0, 0],
            ["Entertainment", 0, 0],
            ["Uncategorized", 0, 0]
        ]
    );
});

test("groups unknown category references as uncategorized without mutating input", () => {
    const transactions = [
        { type: "expense", date: "2026-12-01", value: 25, categoryId: "deleted" }
    ];
    const originalTransactions = structuredClone(transactions);
    const originalCategories = structuredClone(categories);

    const report = calculateExpensesByCategory(
        transactions,
        categories,
        "2026-12"
    );

    assert.equal(report.totalExpenses, 25);
    assert.equal(report.categories.at(-1).amount, 25);
    assert.equal(report.categories.at(-1).percentage, 100);
    assert.deepEqual(transactions, originalTransactions);
    assert.deepEqual(categories, originalCategories);
});

test("calculates a custom inclusive date range without changing source data", () => {
    const transactions = [
        { type: "income", date: "2026-12-01", value: 1000 },
        { type: "expense", date: "2026-12-01", value: 100, categoryId: "food" },
        { type: "expense", date: "2026-12-15", value: 50, categoryId: "transport" },
        { type: "expense", date: "2026-12-16", value: 25, categoryId: null },
        { type: "expense", date: "2026-12-17", value: 999, categoryId: "food" }
    ];
    const originalTransactions = structuredClone(transactions);

    const report = calculateExpensesByCategory(
        transactions,
        categories,
        { startDate: "2026-12-01", endDate: "2026-12-16" }
    );

    assert.equal(report.totalExpenses, 175);
    assert.equal(report.income, 1000);
    assert.equal(report.balance, 825);
    assert.equal(report.transactionCount, 4);
    assert.equal(report.averageExpense, 175 / 3);
    assert.equal(report.highestExpense, 100);
    assert.equal(report.highestExpenseCategory.name, "Food");
    assert.equal(report.lowestExpenseCategory.name, "Uncategorized");
    assert.deepEqual(transactions, originalTransactions);
});
