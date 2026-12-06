// Validate Transaction
export function isValidTransactionValue(value) {
    return value > 0 && value <= 1e+9;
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
export function createTransaction(type, date, value) {
    return {
        id: createTransactionId(),
        type,
        date,
        value
    };
}
