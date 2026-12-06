const DEFAULT_CATEGORY_COLOR = "#19c98b";
let fallbackCategoryId = 0;

function createCategoryId() {
    if (
        typeof globalThis.crypto !== "undefined"
        && typeof globalThis.crypto.randomUUID === "function"
    ) {
        return globalThis.crypto.randomUUID();
    }

    fallbackCategoryId += 1;
    return `category-${Date.now()}-${fallbackCategoryId}`;
}

export function isValidCategoryName(name) {
    return typeof name === "string" && name.trim().length > 0;
}

export function isValidCategoryColor(color) {
    return typeof color === "string" && /^#[\da-f]{6}$/i.test(color);
}

export function isCategoryNameAvailable(categories, name, exceptId = null) {
    if (!isValidCategoryName(name)) {
        return false;
    }

    const normalizedName = name.trim().toLocaleLowerCase();
    return !categories.some(category =>
        category.id !== exceptId
        && category.name.trim().toLocaleLowerCase() === normalizedName
    );
}

export function createCategory(categories, name, color = DEFAULT_CATEGORY_COLOR) {
    if (
        !isValidCategoryName(name)
        || !isValidCategoryColor(color)
        || !isCategoryNameAvailable(categories, name)
    ) {
        return null;
    }

    return {
        id: createCategoryId(),
        name: name.trim(),
        color
    };
}

export function updateCategory(categories, id, name, color) {
    if (
        !isValidCategoryName(name)
        || !isValidCategoryColor(color)
        || !isCategoryNameAvailable(categories, name, id)
    ) {
        return null;
    }

    const category = categories.find(item => item.id === id);
    if (!category) {
        return null;
    }

    category.name = name.trim();
    category.color = color;
    return category;
}

export function isCategoryInUse(transactions, id) {
    return transactions.some(transaction => transaction.categoryId === id);
}

export function removeCategory(categories, id, transactions = []) {
    if (isCategoryInUse(transactions, id)) {
        return null;
    }

    const categoryIndex = categories.findIndex(category => category.id === id);
    if (categoryIndex === -1) {
        return null;
    }

    return categories.splice(categoryIndex, 1)[0];
}