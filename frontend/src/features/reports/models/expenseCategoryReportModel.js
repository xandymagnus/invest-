import { normalizeTransactionDate } from "../../transactions/models/transactionModel.js";
import { normalizeMonth } from "../../transactions/models/monthlyOverviewModel.js";

export const UNCATEGORIZED_CATEGORY = {
    id: null,
    name: "Uncategorized",
    color: "#718198"
};

function normalizePeriod(period) {
    if (typeof period === "string") {
        const month = normalizeMonth(period);
        return month
            ? {
                startDate: `${month}-01`,
                endDate: `${month}-31`
            }
            : null;
    }

    if (!period || typeof period !== "object") {
        return null;
    }

    const startDate = normalizeTransactionDate(period.startDate);
    const endDate = normalizeTransactionDate(period.endDate);
    if (!startDate || !endDate || startDate > endDate) {
        return null;
    }

    return { startDate, endDate };
}

export function calculateExpensesByCategory(
    transactions = [],
    categories = [],
    period
) {
    const normalizedPeriod = normalizePeriod(period);
    const categoryTotals = new Map();

    categories.forEach(category => {
        if (
            category
            && typeof category.id === "string"
            && category.id.trim()
            && !categoryTotals.has(category.id)
        ) {
            categoryTotals.set(category.id, {
                ...category,
                amount: 0,
                transactionCount: 0
            });
        }
    });
    categoryTotals.set(UNCATEGORIZED_CATEGORY.id, {
        ...UNCATEGORIZED_CATEGORY,
        amount: 0,
        transactionCount: 0
    });

    const summary = {
        income: 0,
        expenses: 0,
        balance: 0,
        transactionCount: 0,
        incomeTransactionCount: 0,
        expenseTransactionCount: 0,
        averageExpense: 0,
        highestExpense: 0,
        uncategorizedExpenses: 0
    };
    let totalExpenses = 0;
    if (normalizedPeriod) {
        transactions.forEach(transaction => {
            const transactionDate = normalizeTransactionDate(
                transaction && transaction.date
            );
            if (
                !transaction
                || !transactionDate
                || transactionDate < normalizedPeriod.startDate
                || transactionDate > normalizedPeriod.endDate
                || typeof transaction.value !== "number"
                || !Number.isFinite(transaction.value)
                || transaction.value <= 0
            ) {
                return;
            }

            if (transaction.type === "income") {
                summary.income += transaction.value;
                summary.incomeTransactionCount += 1;
                summary.transactionCount += 1;
                return;
            }

            if (transaction.type !== "expense") {
                return;
            }

            const categoryId = categoryTotals.has(transaction.categoryId)
                ? transaction.categoryId
                : null;
            const category = categoryTotals.get(categoryId);
            category.amount += transaction.value;
            category.transactionCount += 1;
            totalExpenses += transaction.value;
            summary.expenses += transaction.value;
            summary.expenseTransactionCount += 1;
            summary.transactionCount += 1;
            summary.highestExpense = Math.max(
                summary.highestExpense,
                transaction.value
            );
            if (categoryId === null) {
                summary.uncategorizedExpenses += transaction.value;
            }
        });
    }

    const categoryResults = Array.from(categoryTotals.values()).map(category => ({
        id: category.id,
        name: category.name,
        color: category.color,
        amount: category.amount,
        transactionCount: category.transactionCount,
        percentage: totalExpenses === 0
            ? 0
            : (category.amount / totalExpenses) * 100
    }));
    const categoriesWithExpenses = categoryResults.filter(
        category => category.amount > 0
    );

    summary.balance = summary.income - summary.expenses;
    summary.averageExpense = summary.expenseTransactionCount === 0
        ? 0
        : summary.expenses / summary.expenseTransactionCount;

    return {
        period: normalizedPeriod,
        ...summary,
        totalExpenses,
        categories: categoryResults,
        highestExpenseCategory: categoriesWithExpenses.reduce(
            (highest, category) =>
                category.amount > highest.amount ? category : highest,
            categoriesWithExpenses[0] || null
        ),
        lowestExpenseCategory: categoriesWithExpenses.reduce(
            (lowest, category) =>
                category.amount < lowest.amount ? category : lowest,
            categoriesWithExpenses[0] || null
        )
    };
}
