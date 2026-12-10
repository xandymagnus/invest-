import { normalizeTransactionDate } from "../../transactions/models/transactionModel.js";

function matchesSelectedIds(transactionIds, selectedIds) {
    if (selectedIds.length === 0) {
        return true;
    }

    return selectedIds.some(id => transactionIds.includes(id));
}

export function filterTransactions(transactions, filters = {}) {
    const accountIds = Array.isArray(filters.accountIds)
        ? filters.accountIds
        : [];
    const labelIds = Array.isArray(filters.labelIds)
        ? filters.labelIds
        : [];
    const description = typeof filters.description === "string"
        ? filters.description.trim().toLocaleLowerCase()
        : "";

    return transactions.filter(transaction => {
        const transactionDate = normalizeTransactionDate(transaction.date);
        const transactionLabelIds = Array.isArray(transaction.labelIds)
            ? transaction.labelIds
            : [];
        const transactionDescription = typeof transaction.description === "string"
            ? transaction.description.toLocaleLowerCase()
            : "";

        if (
            filters.startDate
            && (!transactionDate || transactionDate < filters.startDate)
        ) {
            return false;
        }
        if (
            filters.endDate
            && (!transactionDate || transactionDate > filters.endDate)
        ) {
            return false;
        }
        if (filters.type && transaction.type !== filters.type) {
            return false;
        }
        if (
            accountIds.length > 0
            || filters.includeUnassignedAccount
        ) {
            const matchesAccount = accountIds.includes(transaction.accountId)
                || (
                    filters.includeUnassignedAccount
                    && !transaction.accountId
                );
            if (!matchesAccount) {
                return false;
            }
        }
        if (
            filters.categoryId
            && transaction.categoryId !== filters.categoryId
        ) {
            return false;
        }
        if (
            filters.includeUncategorized
            && !filters.categoryId
            && transaction.categoryId
        ) {
            return false;
        }
        if (!matchesSelectedIds(transactionLabelIds, labelIds)) {
            return false;
        }
        if (
            filters.paymentMethod
            && transaction.paymentMethod !== filters.paymentMethod
        ) {
            return false;
        }
        if (
            typeof filters.minValue === "number"
            && Number.isFinite(filters.minValue)
            && transaction.value < filters.minValue
        ) {
            return false;
        }
        if (
            typeof filters.maxValue === "number"
            && Number.isFinite(filters.maxValue)
            && transaction.value > filters.maxValue
        ) {
            return false;
        }
        if (description && !transactionDescription.includes(description)) {
            return false;
        }

        return true;
    });
}
