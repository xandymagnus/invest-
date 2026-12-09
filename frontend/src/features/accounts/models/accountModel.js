const ACCOUNT_TYPES = ["checking", "savings", "cash", "wallet", "other"];
const DEFAULT_ACCOUNT_COLOR = "#19c98b";
let fallbackAccountId = 0; // Create a "safe point"

// Create a identifier
function createAccountId(accounts) {
    let id;
    if (
        typeof globalThis.crypto !== "undefined"
        && typeof globalThis.crypto.randomUUID === "function"
    ) {
        id = globalThis.crypto.randomUUID();
    } else {
        fallbackAccountId += 1; // Plus one to fallback variable
        id = `account-${Date.now()}-${fallbackAccountId}`;
    }

    let uniqueId = id;
    let suffix = 1;
    while (accounts.some(account => account.id === uniqueId)) {
        uniqueId = `${id}-${suffix}`;
        suffix += 1;
    }
    return uniqueId;
}

//=====================
// VALIDATIONS
//=====================
export function isValidAccountName(name) {
    return typeof name === "string" && name.trim().length > 0;
}

export function isValidAccountType(type) {
    return ACCOUNT_TYPES.includes(type);
}

export function isValidAccountBalance(balance) {
    return typeof balance === "number"
        && Number.isFinite(balance)
        && balance >= 0;
}

export function isValidAccountColor(color) {
    return typeof color === "string" && /^#[\da-f]{6}$/i.test(color);
}

export function isAccountNameAvailable(accounts, name, exceptId = null) {
    if (!isValidAccountName(name)) {
        return false;
    }

    const normalizedName = name.trim().toLocaleLowerCase();
    return !accounts.some(account =>
        account.id !== exceptId
        && account.name.trim().toLocaleLowerCase() === normalizedName
    );
}

export function createAccount(
    accounts,
    name,
    type,
    initialBalance,
    color = DEFAULT_ACCOUNT_COLOR
) {
    if (
        !isValidAccountName(name)
        || !isValidAccountType(type)
        || !isValidAccountBalance(initialBalance)
        || !isValidAccountColor(color)
        || !isAccountNameAvailable(accounts, name)
    ) {
        return null;
    }

    return {
        id: createAccountId(accounts),
        name: name.trim(),
        type,
        initialBalance,
        color
    };
}

// Uses same logic when create an account, but now need a identfier
export function updateAccount(accounts, id, name, type, initialBalance, color) {
    if (
        !isValidAccountName(name)
        || !isValidAccountType(type)
        || !isValidAccountBalance(initialBalance)
        || !isValidAccountColor(color)
        || !isAccountNameAvailable(accounts, name, id)
    ) {
        return null;
    }

    const account = accounts.find(item => item.id === id);
    if (!account) {
        return null;
    }

    account.name = name.trim();
    account.type = type;
    account.initialBalance = initialBalance;
    account.color = color;
    return account;
}

// Uses account ballance linked to specific accounts
export function calculateAccountBalance(account, transactions = []) {
    return transactions.reduce((balance, transaction) => {
        if (transaction.accountId !== account.id) {
            return balance;
        }
        if (transaction.type === "income") {
            return balance + transaction.value;
        }
        if (transaction.type === "expense") {
            return balance - transaction.value;
        }
        return balance;
    }, account.initialBalance);
}

// Iterate through transactions to identify if this specific account are linked to any transaction (see docs for more informations) 
export function removeAccount(accounts, id, transactions = []) {
    const accountIndex = accounts.findIndex(account => account.id === id);
    if (accountIndex === -1) {
        return null;
    }

    transactions.forEach(transaction => {
        if (transaction.accountId === id) {
            transaction.accountId = null;
        }
    });

    return accounts.splice(accountIndex, 1)[0];
}