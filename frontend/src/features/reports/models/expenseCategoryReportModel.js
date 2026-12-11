import {
    PAYMENT_METHOD_LABELS,
    PAYMENT_METHODS,
    normalizeTransactionDate
} from "../../transactions/models/transactionModel.js";
import { normalizeMonth } from "../../transactions/models/monthlyOverviewModel.js";

export const UNCATEGORIZED_CATEGORY = {
    id: null,
    name: "Uncategorized",
    color: "#718198"
};

export const UNASSIGNED_ACCOUNT = {
    id: null,
    name: "Unassigned",
    color: "#718198"
};

export const UNLABELED_LABEL = {
    id: null,
    name: "Unlabeled",
    color: "#718198"
};

export const UNSPECIFIED_PAYMENT_METHOD = {
    id: null,
    name: "Unspecified",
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

function createAccountTotals(accounts) {
    const accountTotals = new Map();

    if (!Array.isArray(accounts)) {
        return accountTotals;
    }

    accounts.forEach(account => {
        if (
            !account
            || typeof account.id !== "string"
            || !account.id.trim()
            || accountTotals.has(account.id)
        ) {
            return;
        }

        accountTotals.set(account.id, {
            id: account.id,
            name: typeof account.name === "string" && account.name.trim()
                ? account.name.trim()
                : "Unnamed account",
            color: account.color || "#19c98b",
            initialBalance: typeof account.initialBalance === "number"
                && Number.isFinite(account.initialBalance)
                ? account.initialBalance
                : 0,
            income: 0,
            expenses: 0,
            transactionCount: 0,
            balance: 0,
            expensePercentage: 0
        });
    });

    accountTotals.set(UNASSIGNED_ACCOUNT.id, {
        ...UNASSIGNED_ACCOUNT,
        initialBalance: 0,
        income: 0,
        expenses: 0,
        transactionCount: 0,
        balance: 0,
        expensePercentage: 0
    });

    return accountTotals;
}

function createLabelTotals(labels) {
    const labelTotals = new Map();

    if (Array.isArray(labels)) {
        labels.forEach(label => {
            if (
                !label
                || typeof label.id !== "string"
                || !label.id.trim()
                || labelTotals.has(label.id)
            ) {
                return;
            }

            labelTotals.set(label.id, {
                id: label.id,
                name: typeof label.name === "string" && label.name.trim()
                    ? label.name.trim()
                    : "Unnamed label",
                color: label.color || "#3b82f6",
                expenses: 0,
                transactionCount: 0,
                averageExpense: 0,
                expensePercentage: 0
            });
        });
    }

    labelTotals.set(UNLABELED_LABEL.id, {
        ...UNLABELED_LABEL,
        expenses: 0,
        transactionCount: 0,
        averageExpense: 0,
        expensePercentage: 0
    });

    return labelTotals;
}

function createPaymentMethodTotals() {
    const paymentMethodTotals = new Map(
        PAYMENT_METHODS.map(paymentMethod => [
            paymentMethod,
            {
                id: paymentMethod,
                name: PAYMENT_METHOD_LABELS[paymentMethod],
                income: 0,
                expenses: 0,
                transactionCount: 0,
                averageTransactionValue: 0,
                expensePercentage: 0
            }
        ])
    );

    paymentMethodTotals.set(UNSPECIFIED_PAYMENT_METHOD.id, {
        ...UNSPECIFIED_PAYMENT_METHOD,
        income: 0,
        expenses: 0,
        transactionCount: 0,
        averageTransactionValue: 0,
        expensePercentage: 0
    });

    return paymentMethodTotals;
}

function findHighest(items, valueKey) {
    return items.reduce(
        (highest, item) =>
            item[valueKey] > highest[valueKey] ? item : highest,
        items[0] || null
    );
}

export function calculateExpenseReport(
    transactions = [],
    categories = [],
    accounts = [],
    labels = [],
    period
) {
    const normalizedPeriod = normalizePeriod(period);
    const categoryTotals = new Map();
    const accountTotals = createAccountTotals(accounts);
    const labelTotals = createLabelTotals(labels);
    const paymentMethodTotals = createPaymentMethodTotals();

    if (Array.isArray(categories)) {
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
    }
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

    if (normalizedPeriod && Array.isArray(transactions)) {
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
                || (
                    transaction.type !== "income"
                    && transaction.type !== "expense"
                )
            ) {
                return;
            }

            const accountId = accountTotals.has(transaction.accountId)
                ? transaction.accountId
                : null;
            const account = accountTotals.get(accountId);
            const paymentMethodId = paymentMethodTotals.has(
                transaction.paymentMethod
            )
                ? transaction.paymentMethod
                : null;
            const paymentMethod = paymentMethodTotals.get(paymentMethodId);

            summary.transactionCount += 1;
            account.transactionCount += 1;
            paymentMethod.transactionCount += 1;

            if (transaction.type === "income") {
                summary.income += transaction.value;
                summary.incomeTransactionCount += 1;
                account.income += transaction.value;
                paymentMethod.income += transaction.value;
                return;
            }

            const categoryId = categoryTotals.has(transaction.categoryId)
                ? transaction.categoryId
                : null;
            const category = categoryTotals.get(categoryId);
            const transactionLabelIds = Array.isArray(transaction.labelIds)
                ? new Set(transaction.labelIds.filter(
                    labelId => labelTotals.has(labelId)
                ))
                : new Set();

            category.amount += transaction.value;
            category.transactionCount += 1;
            account.expenses += transaction.value;
            paymentMethod.expenses += transaction.value;
            totalExpenses += transaction.value;
            summary.expenses += transaction.value;
            summary.expenseTransactionCount += 1;
            summary.highestExpense = Math.max(
                summary.highestExpense,
                transaction.value
            );

            if (categoryId === null) {
                summary.uncategorizedExpenses += transaction.value;
            }

            if (transactionLabelIds.size === 0) {
                const unlabeled = labelTotals.get(null);
                unlabeled.expenses += transaction.value;
                unlabeled.transactionCount += 1;
            } else {
                transactionLabelIds.forEach(labelId => {
                    const label = labelTotals.get(labelId);
                    label.expenses += transaction.value;
                    label.transactionCount += 1;
                });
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
    const accountResults = Array.from(accountTotals.values()).map(account => ({
        ...account,
        balance: account.initialBalance + account.income - account.expenses,
        expensePercentage: totalExpenses === 0
            ? 0
            : (account.expenses / totalExpenses) * 100
    }));
    const labelResults = Array.from(labelTotals.values()).map(label => ({
        ...label,
        averageExpense: label.transactionCount === 0
            ? 0
            : label.expenses / label.transactionCount,
        expensePercentage: totalExpenses === 0
            ? 0
            : (label.expenses / totalExpenses) * 100
    }));
    const paymentMethodResults = Array.from(
        paymentMethodTotals.values()
    ).map(paymentMethod => ({
        ...paymentMethod,
        averageTransactionValue: paymentMethod.transactionCount === 0
            ? 0
            : (paymentMethod.income + paymentMethod.expenses)
                / paymentMethod.transactionCount,
        expensePercentage: totalExpenses === 0
            ? 0
            : (paymentMethod.expenses / totalExpenses) * 100
    }));

    summary.balance = summary.income - summary.expenses;
    summary.averageExpense = summary.expenseTransactionCount === 0
        ? 0
        : summary.expenses / summary.expenseTransactionCount;

    const configuredAccounts = accountResults.filter(
        account => account.id !== null
    );
    const accountsWithExpenses = configuredAccounts.filter(
        account => account.expenses > 0
    );
    const labelsWithTransactions = labelResults.filter(
        label => label.id !== null && label.transactionCount > 0
    );
    const paymentMethodsWithTransactions = paymentMethodResults.filter(
        paymentMethod => paymentMethod.transactionCount > 0
    );

    return {
        period: normalizedPeriod,
        ...summary,
        totalExpenses,
        categories: categoryResults,
        accounts: accountResults,
        labels: labelResults,
        paymentMethods: paymentMethodResults,
        highestExpenseCategory: categoriesWithExpenses.reduce(
            (highest, category) =>
                category.amount > highest.amount ? category : highest,
            categoriesWithExpenses[0] || null
        ),
        lowestExpenseCategory: categoriesWithExpenses.reduce(
            (lowest, category) =>
                category.amount < lowest.amount ? category : lowest,
            categoriesWithExpenses[0] || null
        ),
        insights: {
            highestExpenseAccount: findHighest(
                accountsWithExpenses,
                "expenses"
            ),
            highestTransactionVolumeAccount: findHighest(
                configuredAccounts.filter(account => account.transactionCount > 0),
                "transactionCount"
            ),
            mostFrequentLabel: findHighest(
                labelsWithTransactions,
                "transactionCount"
            ),
            mostFrequentPaymentMethod: findHighest(
                paymentMethodsWithTransactions,
                "transactionCount"
            ),
            averageSpendingPerAccount: configuredAccounts.length === 0
                ? null
                : configuredAccounts.reduce(
                    (total, account) => total + account.expenses,
                    0
                ) / configuredAccounts.length
        }
    };
}

export function calculateExpensesByCategory(
    transactions = [],
    categories = [],
    period
) {
    return calculateExpenseReport(
        transactions,
        categories,
        [],
        [],
        period
    );
}
