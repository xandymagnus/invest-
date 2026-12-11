import assert from "node:assert/strict";
import test from "node:test";
import {
    calculateExpenseReport,
    calculateExpensesByCategory
} from "../../../frontend/src/features/reports/models/expenseCategoryReportModel.js";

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

test("groups period transactions by account, label, and payment method", () => {
    const accounts = [
        { id: "checking", name: "Checking", initialBalance: 1000, color: "#19c98b" },
        { id: "savings", name: "Savings", initialBalance: 200, color: "#3b82f6" }
    ];
    const labels = [
        { id: "essential", name: "Essential", color: "#ef4444" },
        { id: "flexible", name: "Flexible", color: "#f59e0b" }
    ];
    const transactions = [
        {
            type: "income",
            date: "2026-12-01",
            value: 300,
            accountId: "checking",
            paymentMethod: "pix"
        },
        {
            type: "expense",
            date: "2026-12-02",
            value: 100,
            accountId: "checking",
            labelIds: ["essential", "flexible"],
            paymentMethod: "credit_card"
        },
        {
            type: "expense",
            date: "2026-12-03",
            value: 50,
            accountId: "savings",
            labelIds: ["essential"],
            paymentMethod: "debit_card"
        },
        {
            type: "expense",
            date: "2026-12-04",
            value: 25,
            accountId: null,
            labelIds: ["deleted-label"],
            paymentMethod: null
        },
        {
            type: "income",
            date: "2026-12-05",
            value: 50,
            accountId: null,
            paymentMethod: "pix"
        },
        {
            type: "expense",
            date: "2026-11-30",
            value: 999,
            accountId: "checking",
            labelIds: ["essential"],
            paymentMethod: "cash"
        }
    ];

    const report = calculateExpenseReport(
        transactions,
        [],
        accounts,
        labels,
        "2026-12"
    );

    assert.equal(report.totalExpenses, 175);
    assert.equal(report.income, 350);
    assert.equal(report.transactionCount, 5);
    assert.deepEqual(
        report.accounts.map(account => ({
            name: account.name,
            income: account.income,
            expenses: account.expenses,
            balance: account.balance,
            transactionCount: account.transactionCount,
            expensePercentage: account.expensePercentage
        })),
        [
            {
                name: "Checking",
                income: 300,
                expenses: 100,
                balance: 1200,
                transactionCount: 2,
                expensePercentage: 100 / 175 * 100
            },
            {
                name: "Savings",
                income: 0,
                expenses: 50,
                balance: 150,
                transactionCount: 1,
                expensePercentage: 50 / 175 * 100
            },
            {
                name: "Unassigned",
                income: 50,
                expenses: 25,
                balance: 25,
                transactionCount: 2,
                expensePercentage: 25 / 175 * 100
            }
        ]
    );
    assert.deepEqual(
        report.labels.map(label => ({
            name: label.name,
            expenses: label.expenses,
            transactionCount: label.transactionCount,
            averageExpense: label.averageExpense,
            expensePercentage: label.expensePercentage
        })),
        [
            {
                name: "Essential",
                expenses: 150,
                transactionCount: 2,
                averageExpense: 75,
                expensePercentage: 150 / 175 * 100
            },
            {
                name: "Flexible",
                expenses: 100,
                transactionCount: 1,
                averageExpense: 100,
                expensePercentage: 100 / 175 * 100
            },
            {
                name: "Unlabeled",
                expenses: 25,
                transactionCount: 1,
                averageExpense: 25,
                expensePercentage: 25 / 175 * 100
            }
        ]
    );
    assert.equal(
        report.labels.reduce((total, label) => total + label.expenses, 0),
        275
    );
    assert.deepEqual(
        report.paymentMethods
            .filter(paymentMethod => paymentMethod.transactionCount > 0)
            .map(paymentMethod => ({
                name: paymentMethod.name,
                income: paymentMethod.income,
                expenses: paymentMethod.expenses,
                transactionCount: paymentMethod.transactionCount,
                averageTransactionValue:
                    paymentMethod.averageTransactionValue,
                expensePercentage: paymentMethod.expensePercentage
            })),
        [
            {
                name: "Debit card",
                income: 0,
                expenses: 50,
                transactionCount: 1,
                averageTransactionValue: 50,
                expensePercentage: 50 / 175 * 100
            },
            {
                name: "Credit card",
                income: 0,
                expenses: 100,
                transactionCount: 1,
                averageTransactionValue: 100,
                expensePercentage: 100 / 175 * 100
            },
            {
                name: "Pix",
                income: 350,
                expenses: 0,
                transactionCount: 2,
                averageTransactionValue: 175,
                expensePercentage: 0
            },
            {
                name: "Unspecified",
                income: 0,
                expenses: 25,
                transactionCount: 1,
                averageTransactionValue: 25,
                expensePercentage: 25 / 175 * 100
            }
        ]
    );
    assert.equal(report.insights.highestExpenseAccount.name, "Checking");
    assert.equal(
        report.insights.highestTransactionVolumeAccount.name,
        "Checking"
    );
    assert.equal(report.insights.mostFrequentLabel.name, "Essential");
    assert.equal(
        report.insights.mostFrequentPaymentMethod.name,
        "Pix"
    );
    assert.equal(report.insights.averageSpendingPerAccount, 75);
});

test("handles empty analytics and avoids duplicate label attribution", () => {
    const report = calculateExpenseReport(
        [{
            type: "expense",
            date: "2026-12-01",
            value: 40,
            accountId: "deleted",
            labelIds: ["essential", "essential"],
            paymentMethod: "unknown"
        }],
        [],
        [],
        [{ id: "essential", name: "Essential", color: "#ef4444" }],
        "2026-12"
    );

    assert.equal(report.accounts.at(-1).name, "Unassigned");
    assert.equal(report.accounts.at(-1).transactionCount, 1);
    assert.equal(report.labels[0].expenses, 40);
    assert.equal(report.labels[0].transactionCount, 1);
    assert.equal(report.paymentMethods.at(-1).name, "Unspecified");
    assert.equal(report.insights.highestExpenseAccount, null);
    assert.equal(report.insights.highestTransactionVolumeAccount, null);
    assert.equal(report.insights.averageSpendingPerAccount, null);
});
