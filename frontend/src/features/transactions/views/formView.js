// Buttons
export const buttonAdd = document.getElementById("choose");
export const buttonIncome = document.getElementById("income-btn");
export const buttonExpense = document.getElementById("expense-btn");
export const buttonSend = document.querySelectorAll(".send-value");

// Divs
const divAdd = document.getElementById("add-div");
const divIncome = document.querySelector(".add-income");
const divExpense = document.querySelector(".add-expense");

// Inputs
const inputIncome = document.querySelector(".input-income");
const inputExpense = document.querySelector(".input-expense");
const categorySelects = document.querySelectorAll(".transaction-category-select");
const accountSelects = document.querySelectorAll(".transaction-account-select");

// Display options
export function toggleAddOptions() {
    divAdd.classList.toggle("hidden");

    if (buttonAdd.textContent === "Add ˅") {
        buttonAdd.textContent = "Add ˄";
    } else {
        buttonAdd.textContent = "Add ˅";
    }
}

// Show income form
export function showIncomeForm() {
    buttonAdd.classList.add("hidden");
    divAdd.classList.add("hidden");
    divIncome.classList.remove("hidden");
}

// Show expense form
export function showExpenseForm() {
    buttonAdd.classList.add("hidden");
    divAdd.classList.add("hidden");
    divExpense.classList.remove("hidden");
}

// Return to add button
export function returnToAddButton() {
    divIncome.classList.add("hidden");
    divExpense.classList.add("hidden");
    buttonAdd.classList.remove("hidden");
}

// Get input values
export function getIncomeValue() {
    return Number(inputIncome.value) || 0;
}

export function getExpenseValue() {
    return Number(inputExpense.value) || 0;
}

export function getTransactionCategoryId(button) {
    const transactionEntry = button.closest(".transaction-entry");
    const categorySelect = transactionEntry.querySelector(".transaction-category-select");
    return categorySelect.value || null;
}

export function getTransactionAccountId(button) {
    const transactionEntry = button.closest(".transaction-entry");
    const accountSelect = transactionEntry.querySelector(".transaction-account-select");
    return accountSelect.value || null;
}

export function updateTransactionCategoryOptions(categories) {
    categorySelects.forEach(select => {
        const selectedCategoryId = select.value;
        const uncategorizedOption = document.createElement("option");
        uncategorizedOption.value = "";
        uncategorizedOption.textContent = "Uncategorized";

        const categoryOptions = categories.map(category => {
            const option = document.createElement("option");
            option.value = category.id;
            option.textContent = category.name;
            return option;
        });

        select.replaceChildren(uncategorizedOption, ...categoryOptions);
        select.value = categories.some(category => category.id === selectedCategoryId)
            ? selectedCategoryId
            : "";
    });
}

export function updateTransactionAccountOptions(accounts) {
    accountSelects.forEach(select => {
        const selectedAccountId = select.value;
        const accountOptions = accounts.map(account => {
            const option = document.createElement("option");
            option.value = account.id;
            option.textContent = account.name;
            return option;
        });
        const unassignedOption = document.createElement("option");
        unassignedOption.value = "";
        unassignedOption.textContent = "No account";

        select.replaceChildren(unassignedOption, ...accountOptions);
        select.value = accounts.some(account => account.id === selectedAccountId)
            ? selectedAccountId
            : "";
    });
}

// Clear inputs
export function clearIncomeInput() {
    inputIncome.value = "";
}

export function clearExpenseInput() {
    inputExpense.value = "";
}