//=====================
// Buttons
//=====================
export const buttonAdd = document.getElementById("choose");
export const buttonIncome = document.getElementById("income-btn");
export const buttonExpense = document.getElementById("expense-btn");
export const buttonBack = document.querySelectorAll(".transaction-back");
export const buttonSend = document.querySelectorAll(".send-value");

//=====================
// Divs
//=====================
const divAdd = document.getElementById("add-div");
const divIncome = document.querySelector(".add-income");
const divExpense = document.querySelector(".add-expense");

//=====================
// Inputs
//=====================
const inputIncome = document.querySelector(".input-income");
const inputExpense = document.querySelector(".input-expense");
const dateInputs = document.querySelectorAll(".transaction-date-input");
const paymentMethodSelects = document.querySelectorAll(
    ".transaction-payment-method-select"
);
const categorySelects = document.querySelectorAll(".transaction-category-select");
const accountSelects = document.querySelectorAll(".transaction-account-select");
const labelOptionLists = document.querySelectorAll(".transaction-label-options");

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

// Back to menu
export function returnToAddOptions() {
    divIncome.classList.add("hidden");
    divExpense.classList.add("hidden");
    buttonAdd.classList.remove("hidden");
    buttonAdd.textContent = "Add ˄";
    divAdd.classList.remove("hidden");
    buttonIncome.focus();
}

// Return to add button
export function returnToAddButton() {
    divIncome.classList.add("hidden");
    divExpense.classList.add("hidden");
    divAdd.classList.add("hidden");
    buttonAdd.classList.remove("hidden");
    buttonAdd.textContent = "Add ˅";
}

// Get input values
export function getIncomeValue() {
    return Number(inputIncome.value) || 0;
}

export function getExpenseValue() {
    return Number(inputExpense.value) || 0;
}


// Get features id's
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

export function getTransactionLabelIds(button) {
    const transactionEntry = button.closest(".transaction-entry");
    return Array.from(
        transactionEntry.querySelectorAll(".transaction-label-options input:checked"),
        input => input.value
    );
}

export function getTransactionDescription(button) {
    const transactionEntry = button.closest(".transaction-entry");
    return transactionEntry.querySelector(
        ".transaction-description-input"
    ).value.trim();
}

export function getTransactionDate(button) {
    const transactionEntry = button.closest(".transaction-entry");
    return transactionEntry.querySelector(".transaction-date-input").value;
}

export function getTransactionPaymentMethod(button) {
    const transactionEntry = button.closest(".transaction-entry");
    return transactionEntry.querySelector(
        ".transaction-payment-method-select"
    ).value;
}

export function initializeTransactionForm(currentDate) {
    dateInputs.forEach(input => {
        input.value = currentDate;
        input.defaultValue = currentDate;
    });
    paymentMethodSelects.forEach(select => {
        select.value = "other";
    });
}

// Function to update category value
export function updateTransactionCategoryOptions(categories) {
    // Iterate through categories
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

// Function to update account value
export function updateTransactionAccountOptions(accounts) {
    // Iterate through accs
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

// Function to update a label value
export function updateTransactionLabelOptions(labels) {
    labelOptionLists.forEach(optionList => {
        const selectedLabelIds = new Set(
            Array.from(
                optionList.querySelectorAll("input:checked"),
                input => input.value
            )
        );
        optionList.replaceChildren();

        if (labels.length === 0) {
            const emptyMessage = document.createElement("span");
            emptyMessage.classList.add("transaction-label-empty");
            emptyMessage.textContent = "No labels available.";
            optionList.appendChild(emptyMessage);
            return;
        }

        // Iterate through labels
        labels.forEach(label => {
            const option = document.createElement("label");
            option.classList.add("transaction-label-option");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = label.id;
            checkbox.checked = selectedLabelIds.has(label.id);

            const name = document.createElement("span");
            name.textContent = label.name;
            name.style.setProperty("--label-color", label.color);

            option.append(checkbox, name);
            optionList.appendChild(option);
        });
    });
}

// Clear inputs
export function clearIncomeInput() {
    inputIncome.value = "";
    clearTransactionEntry(".add-income");
}

export function clearExpenseInput() {
    inputExpense.value = "";
    clearTransactionEntry(".add-expense");
}

function clearTransactionEntry(selector) {
    const entry = document.querySelector(selector);
    entry.querySelector(".transaction-description-input").value = "";
    entry.querySelector(".transaction-date-input").value =
        entry.querySelector(".transaction-date-input").defaultValue;
    entry.querySelector(".transaction-payment-method-select").value = "other";
}