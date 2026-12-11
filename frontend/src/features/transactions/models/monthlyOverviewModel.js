import { normalizeTransactionDate } from "./transactionModel.js";

export function normalizeMonth(month) {
    if (typeof month !== "string") {
        return null;
    }

    const match = /^(\d{4})-(\d{2})$/.exec(month);
    if (!match) {
        return null;
    }

    const year = Number(match[1]);
    const monthNumber = Number(match[2]);
    const parsedDate = new Date(0);
    parsedDate.setUTCHours(0, 0, 0, 0);
    parsedDate.setUTCFullYear(year, monthNumber - 1, 1);

    if (
        parsedDate.getUTCFullYear() !== year
        || parsedDate.getUTCMonth() !== monthNumber - 1
    ) {
        return null;
    }

    return `${match[1]}-${match[2]}`;
}

export function getCurrentMonth(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
}

export function shiftMonth(month, offset) {
    const normalizedMonth = normalizeMonth(month);
    if (!normalizedMonth || !Number.isInteger(offset)) {
        return null;
    }

    const [year, monthNumber] = normalizedMonth.split("-").map(Number);
    const shiftedDate = new Date(0);
    shiftedDate.setUTCHours(0, 0, 0, 0);
    shiftedDate.setUTCFullYear(year, monthNumber - 1 + offset, 1);

    return normalizeMonth(
        `${shiftedDate.getUTCFullYear()}-${String(
            shiftedDate.getUTCMonth() + 1
        ).padStart(2, "0")}`
    );
}

export function calculateMonthlyOverview(transactions = [], month) {
    const normalizedMonth = normalizeMonth(month);
    const overview = {
        income: 0,
        expenses: 0,
        balance: 0,
        transactionCount: 0
    };

    if (!normalizedMonth) {
        return overview;
    }

    transactions.forEach(transaction => {
        const transactionDate = normalizeTransactionDate(
            transaction && transaction.date
        );
        if (
            !transactionDate
            || !transactionDate.startsWith(`${normalizedMonth}-`)
            || (
                transaction.type !== "income"
                && transaction.type !== "expense"
            )
        ) {
            return;
        }

        overview.transactionCount += 1;
        if (transaction.type === "income") {
            overview.income += transaction.value;
        } else {
            overview.expenses += transaction.value;
        }
    });

    overview.balance = overview.income - overview.expenses;
    return overview;
}
