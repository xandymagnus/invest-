import { isValidTransactionValue } from "../features/transactions/models/transactionModel.js";

const TRANSACTIONS_STORAGE_KEY = "investPlus.transactions.v1";

export function loadTransactions() {
    let serializedTransactions;
    try {
        serializedTransactions = globalThis.localStorage.getItem(
            TRANSACTIONS_STORAGE_KEY
        );
    } catch (error) {
        console.error("Unable to read transactions from local storage.", error);
        return [];
    }

    if (serializedTransactions === null) {
        return [];
    }

    let storedTransactions;
    try {
        storedTransactions = JSON.parse(serializedTransactions);
    } catch (error) {
        console.warn("Saved transactions are invalid JSON; starting with an empty list.", error);
        return [];
    }

    if (!Array.isArray(storedTransactions)) {
        console.warn("Saved transactions are not a list; starting with an empty list.");
        return [];
    }

    const transactions = [];
    const transactionIds = new Set();
    let invalidTransactionCount = 0;

    storedTransactions.forEach(transaction => {
        if (
            !transaction
            || typeof transaction !== "object"
            || Array.isArray(transaction)
            || typeof transaction.id !== "string"
            || !transaction.id.trim()
            || (transaction.type !== "income" && transaction.type !== "expense")
            || typeof transaction.date !== "string"
            || !transaction.date.trim()
            || typeof transaction.value !== "number"
            || !Number.isFinite(transaction.value)
            || !isValidTransactionValue(transaction.value)
            || transactionIds.has(transaction.id)
        ) {
            invalidTransactionCount += 1;
            return;
        }

        transactionIds.add(transaction.id);
        transactions.push({
            id: transaction.id,
            type: transaction.type,
            date: transaction.date,
            value: transaction.value
        });
    });

    if (invalidTransactionCount > 0) {
        console.warn(
            `Ignored ${invalidTransactionCount} invalid saved transaction(s).`
        );
    }

    return transactions;
}

export function saveTransactions(transactions) {
    try {
        globalThis.localStorage.setItem(
            TRANSACTIONS_STORAGE_KEY,
            JSON.stringify(transactions)
        );
        return true;
    } catch (error) {
        console.error("Unable to save transactions to local storage.", error);
        return false;
    }
}