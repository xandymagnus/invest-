import { isValidTransactionValue } from "../features/transactions/models/transactionModel.js";
import {
    isValidCategoryColor,
    isValidCategoryName
} from "../features/categories/models/categoryModel.js";

const TRANSACTIONS_STORAGE_KEY = "investPlus.transactions.v1";
const CATEGORIES_STORAGE_KEY = "investPlus.categories.v1";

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
        const categoryId = transaction && transaction.categoryId !== undefined
            ? transaction.categoryId
            : null;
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
            || (
                categoryId !== null
                && (typeof categoryId !== "string" || !categoryId.trim())
            )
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
            value: transaction.value,
            categoryId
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

export function loadCategories() {
    let serializedCategories;
    try {
        serializedCategories = globalThis.localStorage.getItem(
            CATEGORIES_STORAGE_KEY
        );
    } catch (error) {
        console.error("Unable to read categories from local storage.", error);
        return [];
    }

    if (serializedCategories === null) {
        return [];
    }

    let storedCategories;
    try {
        storedCategories = JSON.parse(serializedCategories);
    } catch (error) {
        console.warn("Saved categories are invalid JSON; starting with an empty list.", error);
        return [];
    }

    if (!Array.isArray(storedCategories)) {
        console.warn("Saved categories are not a list; starting with an empty list.");
        return [];
    }

    const categories = [];
    const categoryIds = new Set();
    const categoryNames = new Set();
    let invalidCategoryCount = 0;

    storedCategories.forEach(category => {
        const normalizedName = category
            && typeof category.name === "string"
            ? category.name.trim().toLocaleLowerCase()
            : "";
        if (
            !category
            || typeof category !== "object"
            || Array.isArray(category)
            || typeof category.id !== "string"
            || !category.id.trim()
            || !isValidCategoryName(category.name)
            || !isValidCategoryColor(category.color)
            || categoryIds.has(category.id)
            || categoryNames.has(normalizedName)
        ) {
            invalidCategoryCount += 1;
            return;
        }

        categoryIds.add(category.id);
        categoryNames.add(normalizedName);
        categories.push({
            id: category.id,
            name: category.name.trim(),
            color: category.color
        });
    });

    if (invalidCategoryCount > 0) {
        console.warn(
            `Ignored ${invalidCategoryCount} invalid saved categor${invalidCategoryCount === 1 ? "y" : "ies"}.`
        );
    }

    return categories;
}

export function saveCategories(categories) {
    try {
        globalThis.localStorage.setItem(
            CATEGORIES_STORAGE_KEY,
            JSON.stringify(categories)
        );
        return true;
    } catch (error) {
        console.error("Unable to save categories to local storage.", error);
        return false;
    }
}