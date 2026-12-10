// Validate Transaction
export function isValidTransactionValue(value) {
    return typeof value === "number"
        && Number.isFinite(value)
        && value > 0
        && value <= 1e+9;
}

export const PAYMENT_METHODS = [
    "cash",
    "debit_card",
    "credit_card",
    "pix",
    "bank_transfer",
    "other"
];

export const PAYMENT_METHOD_LABELS = {
    cash: "Cash",
    debit_card: "Debit card",
    credit_card: "Credit card",
    pix: "Pix",
    bank_transfer: "Bank transfer",
    other: "Other"
};

export function isValidPaymentMethod(paymentMethod) {
    return PAYMENT_METHODS.includes(paymentMethod);
}

export function normalizeTransactionDate(date) {
    if (typeof date !== "string") {
        return null;
    }

    const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const legacyDate = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date);
    const normalizedDate = isoDate
        ? date
        : legacyDate
            ? `${legacyDate[3]}-${legacyDate[1].padStart(2, "0")}-${legacyDate[2].padStart(2, "0")}`
            : null;
    if (!normalizedDate) {
        return null;
    }

    const [year, month, day] = normalizedDate.split("-").map(Number);
    const parsedDate = new Date(0);
    parsedDate.setUTCHours(0, 0, 0, 0);
    parsedDate.setUTCFullYear(year, month - 1, day);
    if (
        parsedDate.getUTCFullYear() !== year
        || parsedDate.getUTCMonth() !== month - 1
        || parsedDate.getUTCDate() !== day
    ) {
        return null;
    }

    return normalizedDate;
}

export function isValidTransactionDescription(description) {
    return typeof description === "string" && description.length <= 200;
}

export function formatTransactionDate(date) {
    const normalizedDate = normalizeTransactionDate(date);
    if (!normalizedDate) {
        return date;
    }

    const [year, month, day] = normalizedDate.split("-");
    return `${month}/${day}/${year}`;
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
    labelIds = [],
    description = "",
    paymentMethod = "other"
) {
    return {
        id: createTransactionId(),
        type,
        date: normalizeTransactionDate(date) || date,
        value,
        description,
        paymentMethod,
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
    labelIds,
    description,
    date,
    paymentMethod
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
    if (
        description !== undefined
        && !isValidTransactionDescription(description)
    ) {
        return null;
    }
    if (date !== undefined && !normalizeTransactionDate(date)) {
        return null;
    }
    if (
        paymentMethod !== undefined
        && !isValidPaymentMethod(paymentMethod)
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
    if (labelIds !== undefined) {
        transaction.labelIds = [...labelIds];
    }
    if (description !== undefined) {
        transaction.description = description;
    }
    if (date !== undefined) {
        transaction.date = normalizeTransactionDate(date);
    }
    if (paymentMethod !== undefined) {
        transaction.paymentMethod = paymentMethod;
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
