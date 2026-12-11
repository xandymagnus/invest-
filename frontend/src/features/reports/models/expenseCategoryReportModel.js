import { normalizeTransactionDate } from "../../transactions/models/transactionModel.js";
import { normalizeMonth } from "../../transactions/models/monthlyOverviewModel.js";

export const UNCATEGORIZED_CATEGORY = {
    id: null,
    name: "Uncategorized",
    color: "#718198"
};

export function calculateExpensesByCategory(
    transactions = [],
    categories = [],
    month
) {
    const normalizedMonth = normalizeMonth(month);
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
                amount: 0
            });
        }
    });
    categoryTotals.set(UNCATEGORIZED_CATEGORY.id, {
        ...UNCATEGORIZED_CATEGORY,
        amount: 0
    });

    let totalExpenses = 0;
    if (normalizedMonth) {
        transactions.forEach(transaction => {
            const transactionDate = normalizeTransactionDate(
                transaction && transaction.date
            );
            if (
                !transaction
                || transaction.type !== "expense"
                || !transactionDate
                || !transactionDate.startsWith(`${normalizedMonth}-`)
                || typeof transaction.value !== "number"
                || !Number.isFinite(transaction.value)
                || transaction.value <= 0
            ) {
                return;
            }

            const categoryId = categoryTotals.has(transaction.categoryId)
                ? transaction.categoryId
                : null;
            const category = categoryTotals.get(categoryId);
            category.amount += transaction.value;
            totalExpenses += transaction.value;
        });
    }

    const categoryResults = Array.from(categoryTotals.values()).map(category => ({
        id: category.id,
        name: category.name,
        color: category.color,
        amount: category.amount,
        percentage: totalExpenses === 0
            ? 0
            : (category.amount / totalExpenses) * 100
    }));

    return {
        totalExpenses,
        categories: categoryResults
    };
}
