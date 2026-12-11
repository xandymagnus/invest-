import assert from "node:assert/strict";
import test from "node:test";
import { calculateHistoricalReport } from "../../../frontend/src/features/reports/models/historicalReportModel.js";

const categories = [
    { id: "food", name: "Food", color: "#10b981" },
    { id: "transport", name: "Transport", color: "#3b82f6" }
];

test("aggregates monthly income, expenses, balances, and counts with inclusive boundaries", () => {
    const transactions = [
        { type: "income", date: "2026-10-31", value: 1000 },
        { type: "expense", date: "2026-10-01", value: 100, categoryId: "food" },
        { type: "income", date: "2026-11-01", value: 1200 },
        { type: "expense", date: "2026-11-30", value: 300, categoryId: "transport" },
        { type: "expense", date: "2026-12-01", value: 150, categoryId: "food" },
        { type: "expense", date: "2026-12-31", value: 50, categoryId: "food" }
    ];

    const report = calculateHistoricalReport(
        transactions,
        categories,
        "2026-12",
        "2026-11"
    );

    assert.equal(report.monthly.length, 12);
    assert.deepEqual(report.monthly.at(-1), {
        month: "2026-12",
        income: 0,
        expenses: 200,
        balance: -200,
        transactionCount: 2
    });
    assert.deepEqual(report.monthly.at(-2), {
        month: "2026-11",
        income: 1200,
        expenses: 300,
        balance: 900,
        transactionCount: 2
    });
    assert.equal(report.current.expenses, 200);
    assert.equal(report.comparison.expenseDifference, -100);
    assert.ok(
        Math.abs(report.comparison.expensePercentageChange - (-100 / 3)) < 1e-10
    );
    assert.equal(report.comparison.incomeDifference, -1200);
    assert.equal(report.comparison.incomePercentageChange, -100);
    assert.equal(report.comparison.balanceDifference, -1100);
});

test("calculates category increases, reductions, and average monthly spending", () => {
    const transactions = [
        { type: "expense", date: "2026-11-01", value: 100, categoryId: "food" },
        { type: "expense", date: "2026-11-10", value: 50, categoryId: "transport" },
        { type: "expense", date: "2026-12-01", value: 250, categoryId: "food" },
        { type: "expense", date: "2026-12-10", value: 25, categoryId: "transport" },
        { type: "expense", date: "2026-12-20", value: 75, categoryId: null }
    ];

    const report = calculateHistoricalReport(
        transactions,
        categories,
        "2026-12",
        "2026-11"
    );

    assert.deepEqual(
        report.largestIncreases.map(category => [
            category.name,
            category.change,
            category.percentageChange
        ]),
        [
            ["Food", 150, 150],
            ["Uncategorized", 75, null]
        ]
    );
    assert.deepEqual(
        report.largestReductions.map(category => [
            category.name,
            category.change,
            category.percentageChange
        ]),
        [["Transport", -25, -50]]
    );
    assert.equal(
        report.categoryTrends.find(category => category.id === "food")
            .averageMonthlyExpenses,
        250 / 12
    );
});

test("handles zero baselines without inventing a percentage change", () => {
    const report = calculateHistoricalReport(
        [
            { type: "income", date: "2026-12-01", value: 100 },
            { type: "expense", date: "2026-12-02", value: 50, categoryId: "food" }
        ],
        categories,
        "2026-12",
        "2026-11"
    );

    assert.equal(report.comparison.expensePercentageChange, null);
    assert.equal(report.comparison.incomePercentageChange, null);
    assert.equal(
        report.categoryTrends.find(category => category.id === "food")
            .percentageChange,
        null
    );
});

test("uses custom ranges as inclusive monthly periods and returns safe empty results", () => {
    const transactions = [
        { type: "income", date: "2026-12-01", value: 100 },
        { type: "expense", date: "2026-12-31", value: 25, categoryId: "food" },
        { type: "income", date: "2027-01-01", value: 200 },
        { type: "expense", date: "2027-01-31", value: 50, categoryId: "transport" },
        { type: "expense", date: "2027-02-01", value: 999, categoryId: "food" }
    ];

    const report = calculateHistoricalReport(
        transactions,
        categories,
        { startDate: "2026-12-01", endDate: "2027-01-31" },
        { startDate: "2026-10-01", endDate: "2026-11-30" }
    );

    assert.deepEqual(report.monthly.map(item => item.month), [
        "2026-12",
        "2027-01"
    ]);
    assert.equal(report.current.income, 300);
    assert.equal(report.current.expenses, 75);
    assert.equal(report.comparison.expenseDifference, 75);
    assert.equal(report.comparison.expensePercentageChange, null);

    const emptyReport = calculateHistoricalReport(
        transactions,
        categories,
        "2028-01",
        "2027-12"
    );
    assert.equal(emptyReport.insights.hasEnoughHistory, false);
    assert.equal(emptyReport.insights.highestSpendingMonth, null);
    assert.equal(emptyReport.insights.lowestSpendingMonth, null);
    assert.equal(emptyReport.insights.highestTransactionMonth, null);
});

test("reports insights only when at least two active historical months exist", () => {
    const report = calculateHistoricalReport(
        [
            { type: "expense", date: "2026-11-15", value: 300, categoryId: "food" },
            { type: "income", date: "2026-12-01", value: 1000 },
            { type: "expense", date: "2026-12-10", value: 100, categoryId: "food" },
            { type: "expense", date: "2026-12-20", value: 50, categoryId: "transport" }
        ],
        categories,
        "2026-12",
        "2026-11"
    );

    assert.equal(report.insights.hasEnoughHistory, true);
    assert.equal(report.insights.highestSpendingMonth.month, "2026-11");
    assert.equal(report.insights.lowestSpendingMonth.month, "2026-12");
    assert.equal(report.insights.averageMonthlyExpenses, 450 / 12);
    assert.equal(report.insights.averageMonthlyIncome, 1000 / 12);
    assert.equal(report.insights.highestTransactionMonth.month, "2026-12");
});

test("does not expose trend averages when only one active month exists", () => {
    const report = calculateHistoricalReport(
        [
            { type: "income", date: "2026-12-01", value: 1000 },
            { type: "expense", date: "2026-12-10", value: 100, categoryId: "food" }
        ],
        categories,
        "2026-12",
        "2026-11"
    );

    assert.equal(report.insights.hasEnoughHistory, false);
    assert.equal(report.insights.averageMonthlyExpenses, null);
    assert.equal(report.insights.averageMonthlyIncome, null);
});
