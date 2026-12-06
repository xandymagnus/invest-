export function calculate(transactions = []) {
    return transactions.reduce((balance, transaction) => {
        if (transaction.type === "income") {
            return balance + transaction.value;
        }

        if (transaction.type === "expense") {
            return balance - transaction.value;
        }

        return balance;
    }, 0);
}
