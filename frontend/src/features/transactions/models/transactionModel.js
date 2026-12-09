// Validate Transaction
export function isValidTransactionValue(value) {
    return typeof value === "number"
        && Number.isFinite(value)
        && value > 0
        && value <= 1e+9;
}

// Validate label ID
export function isValidLabelIds(labelIds) {
    return Array.isArray(labelIds)
        && labelIds.every(id => typeof id === "string" && id.trim().length > 0)
        && new Set(labelIds).size === labelIds.length;
}

let fallbackTransactionId = 0; // Create a fallack for security when creating a transaction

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
    accountId = null,
    labelIds = []
) {
    return {
        id: createTransactionId(),
        type,
        date,
        value,
        categoryId,
        accountId,
        labelIds: [...labelIds]
    };
}

// Update transaction using same params and validate using "isValidTransactionValue()" function
export function updateTransaction(
    transactions,
    id,
    value,
    categoryId,
    accountId,
    labelIds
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
    if (labelIds !== undefined && !isValidLabelIds(labelIds)) {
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
    if (labelIds !== undefined) {
        transaction.labelIds = [...labelIds];
    }
    return transaction;
}

// Remove the transaction using your id
export function removeTransaction(transactions, id) {
    const transactionIndex = transactions.findIndex(item => item.id === id);
    if (transactionIndex === -1) {
        return null;
    }

    return transactions.splice(transactionIndex, 1)[0];
}
