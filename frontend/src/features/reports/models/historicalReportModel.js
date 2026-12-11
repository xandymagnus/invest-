import { normalizeMonth, shiftMonth } from "../../transactions/models/monthlyOverviewModel.js";
import { normalizeTransactionDate } from "../../transactions/models/transactionModel.js";

const UNCATEGORIZED_CATEGORY = {
    id: null,
    name: "Uncategorized",
    color: "#718198"
};

function normalizePeriod(period) {
    if (typeof period === "string") {
        const month = normalizeMonth(period);
        if (!month) {
            return null;
        }

        const [year, monthNumber] = month.split("-").map(Number);
        const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
        return {
            startDate: `${month}-01`,
            endDate: `${month}-${String(lastDay).padStart(2, "0")}`,
            isMonth: true
        };
    }

    if (!period || typeof period !== "object") {
        return null;
    }

    const startDate = normalizeTransactionDate(period.startDate);
    const endDate = normalizeTransactionDate(period.endDate);
    if (!startDate || !endDate || startDate > endDate) {
        return null;
    }

    return { startDate, endDate, isMonth: false };
}

function getMonthEnd(month) {
    const [year, monthNumber] = month.split("-").map(Number);
    const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    return `${month}-${String(lastDay).padStart(2, "0")}`;
}

function getMonthKeys(startDate, endDate) {
    const startMonth = startDate.slice(0, 7);
    const endMonth = endDate.slice(0, 7);
    const months = [];
    let month = startMonth;

    while (month <= endMonth) {
        months.push(month);
        month = shiftMonth(month, 1);
    }

    return months;
}

function createCategoryTotals(categories) {
    const totals = new Map();

    if (Array.isArray(categories)) {
        categories.forEach(category => {
            if (
                category
                && typeof category.id === "string"
                && category.id.trim()
                && !totals.has(category.id)
            ) {
                totals.set(category.id, {
                    id: category.id,
                    name: typeof category.name === "string" && category.name.trim()
                        ? category.name.trim()
                        : "Unnamed category",
                    color: category.color || "#19c98b",
                    expenses: 0
                });
            }
        });
    }

    totals.set(UNCATEGORIZED_CATEGORY.id, {
        ...UNCATEGORIZED_CATEGORY,
        expenses: 0
    });
    return totals;
}

function isValidTransaction(transaction) {
    return Boolean(
        transaction
        && normalizeTransactionDate(transaction.date)
        && typeof transaction.value === "number"
        && Number.isFinite(transaction.value)
        && transaction.value > 0
        && (
            transaction.type === "income"
            || transaction.type === "expense"
        )
    );
}

function calculatePeriodSummary(transactions, period) {
    const summary = {
        income: 0,
        expenses: 0,
        balance: 0,
        transactionCount: 0
    };

    if (!period || !Array.isArray(transactions)) {
        return summary;
    }

    transactions.forEach(transaction => {
        if (!isValidTransaction(transaction)) {
            return;
        }

        const date = normalizeTransactionDate(transaction.date);
        if (date < period.startDate || date > period.endDate) {
            return;
        }

        summary.transactionCount += 1;
        if (transaction.type === "income") {
            summary.income += transaction.value;
        } else {
            summary.expenses += transaction.value;
        }
    });

    summary.balance = summary.income - summary.expenses;
    return summary;
}

function calculateCategoryExpenses(transactions, categories, period) {
    const totals = createCategoryTotals(categories);

    if (!period || !Array.isArray(transactions)) {
        return Array.from(totals.values());
    }

    transactions.forEach(transaction => {
        if (
            !isValidTransaction(transaction)
            || transaction.type !== "expense"
        ) {
            return;
        }

        const date = normalizeTransactionDate(transaction.date);
        if (date < period.startDate || date > period.endDate) {
            return;
        }

        const categoryId = totals.has(transaction.categoryId)
            ? transaction.categoryId
            : null;
        totals.get(categoryId).expenses += transaction.value;
    });

    return Array.from(totals.values());
}

function calculatePercentageChange(current, previous) {
    if (previous === 0) {
        return current === 0 ? 0 : null;
    }

    return ((current - previous) / Math.abs(previous)) * 100;
}

function findMonthWithLargest(items, key) {
    return items.reduce(
        (highest, item) => item[key] > highest[key] ? item : highest,
        items[0] || null
    );
}

function findMonthWithSmallest(items, key) {
    return items.reduce(
        (lowest, item) => item[key] < lowest[key] ? item : lowest,
        items[0] || null
    );
}

export function calculateHistoricalReport(
    transactions = [],
    categories = [],
    period,
    comparisonPeriod
) {
    const normalizedPeriod = normalizePeriod(period);
    const normalizedComparisonPeriod = normalizePeriod(comparisonPeriod);

    if (!normalizedPeriod) {
        return {
            period: null,
            comparisonPeriod: normalizedComparisonPeriod,
            monthly: [],
            comparison: null,
            categoryTrends: [],
            largestIncreases: [],
            largestReductions: [],
            insights: {
                hasEnoughHistory: false,
                highestSpendingMonth: null,
                lowestSpendingMonth: null,
                averageMonthlyExpenses: null,
                averageMonthlyIncome: null,
                highestTransactionMonth: null
            }
        };
    }

    const trendStartMonth = normalizedPeriod.isMonth
        ? shiftMonth(normalizedPeriod.startDate.slice(0, 7), -11)
        : normalizedPeriod.startDate.slice(0, 7);
    const trendEndMonth = normalizedPeriod.endDate.slice(0, 7);
    const trendPeriod = {
        startDate: `${trendStartMonth}-01`,
        endDate: getMonthEnd(trendEndMonth)
    };
    const monthKeys = getMonthKeys(
        trendPeriod.startDate,
        trendPeriod.endDate
    );
    const monthly = monthKeys.map(month => ({
        month,
        ...calculatePeriodSummary(transactions, {
            startDate: `${month}-01`,
            endDate: getMonthEnd(month)
        })
    }));
    const activeMonths = monthly.filter(item => item.transactionCount > 0);
    const hasEnoughHistory = activeMonths.length >= 2;
    const monthCount = monthly.length;
    const averageMonthlyExpenses = !hasEnoughHistory || monthCount === 0
        ? null
        : monthly.reduce((total, item) => total + item.expenses, 0) / monthCount;
    const averageMonthlyIncome = !hasEnoughHistory || monthCount === 0
        ? null
        : monthly.reduce((total, item) => total + item.income, 0) / monthCount;

    const currentSummary = calculatePeriodSummary(
        transactions,
        normalizedPeriod
    );
    const comparisonSummary = normalizedComparisonPeriod
        ? calculatePeriodSummary(transactions, normalizedComparisonPeriod)
        : null;
    const comparison = comparisonSummary
        ? {
            period: normalizedComparisonPeriod,
            ...comparisonSummary,
            expenseDifference:
                currentSummary.expenses - comparisonSummary.expenses,
            expensePercentageChange: calculatePercentageChange(
                currentSummary.expenses,
                comparisonSummary.expenses
            ),
            incomeDifference:
                currentSummary.income - comparisonSummary.income,
            incomePercentageChange: calculatePercentageChange(
                currentSummary.income,
                comparisonSummary.income
            ),
            balanceDifference:
                currentSummary.balance - comparisonSummary.balance
        }
        : null;

    const currentCategories = calculateCategoryExpenses(
        transactions,
        categories,
        normalizedPeriod
    );
    const comparisonCategories = normalizedComparisonPeriod
        ? calculateCategoryExpenses(
            transactions,
            categories,
            normalizedComparisonPeriod
        )
        : [];
    const comparisonCategoryMap = new Map(
        comparisonCategories.map(category => [category.id, category.expenses])
    );
    const categoryTrends = currentCategories.map(category => {
        const previousExpenses = comparisonCategoryMap.get(category.id) || 0;
        const change = category.expenses - previousExpenses;
        return {
            ...category,
            previousExpenses,
            change,
            percentageChange: calculatePercentageChange(
                category.expenses,
                previousExpenses
            ),
            averageMonthlyExpenses: monthCount === 0
                ? 0
                : category.expenses / monthCount
        };
    });

    return {
        period: normalizedPeriod,
        comparisonPeriod: normalizedComparisonPeriod,
        monthly,
        current: currentSummary,
        comparison,
        categoryTrends,
        largestIncreases: categoryTrends
            .filter(category => category.change > 0)
            .sort((first, second) => second.change - first.change)
            .slice(0, 5),
        largestReductions: categoryTrends
            .filter(category => category.change < 0)
            .sort((first, second) => first.change - second.change)
            .slice(0, 5),
        insights: {
            hasEnoughHistory,
            highestSpendingMonth: hasEnoughHistory
                ? findMonthWithLargest(activeMonths, "expenses")
                : null,
            lowestSpendingMonth: hasEnoughHistory
                ? findMonthWithSmallest(activeMonths, "expenses")
                : null,
            averageMonthlyExpenses,
            averageMonthlyIncome,
            highestTransactionMonth: hasEnoughHistory
                ? findMonthWithLargest(activeMonths, "transactionCount")
                : null
        }
    };
}
