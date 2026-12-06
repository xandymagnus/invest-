// Validate Transaction
export function isValidTransactionValue(value) {
    return typeof value === "number"
        && Number.isFinite(value)
        && value > 0
        && value <= 1e+9;
}

let fallbackTransactionId = 0;

function createTransactionId() {
    if (
        typeof globalThis.crypto !== "undefined"
        && typeof globalThis.crypto.randomUUID === "function"
    ) {
        return globalThis.crypto.randomUUID();
    }

    fallbackTransactionId += 1;
    return `transaction-${Date.now()}-${fallbackTransactionId}`;
}

// Create a base transaction with necessary params
export function createTransaction(
    type,
    date,
    value,
    categoryId = null,
    accountId = null
) {
    return {
        id: createTransactionId(),
        type,
        date,
        value,
        categoryId,
        accountId
    };
}

export function updateTransaction(
    transactions,
    id,
    value,
    categoryId,
    accountId
) {
    if (!isValidTransactionValue(value)) {
        return null;
    }

    if (
        categoryId !== undefined
        && categoryId !== null
        && (typeof categoryId !== "string" || !categoryId.trim())
    ) {
        return null;
    }
    if (
        accountId !== undefined
        && accountId !== null
        && (typeof accountId !== "string" || !accountId.trim())
    ) {
        return null;
    }

    const transaction = transactions.find(item => item.id === id);
    if (!transaction) {
        return null;
    }

    transaction.value = value;
    if (categoryId !== undefined) {
        transaction.categoryId = categoryId;
    }
    if (accountId !== undefined) {
        transaction.accountId = accountId;
    }
    return transaction;
}

export function removeTransaction(transactions, id) {
    const transactionIndex = transactions.findIndex(item => item.id === id);
    if (transactionIndex === -1) {
        return null;
    }

    return transactions.splice(transactionIndex, 1)[0];
}
