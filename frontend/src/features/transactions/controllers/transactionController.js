// Models
import { calculate } from "../models/balanceModel.js";
import {
    isValidTransactionValue,
    createTransaction
} from "../models/transactionModel.js";

// Views
import {
    buttonAdd,
    buttonIncome,
    buttonExpense,
    buttonSend,
    toggleAddOptions,
    showIncomeForm,
    showExpenseForm,
    returnToAddButton,
    getIncomeValue,
    getExpenseValue,
    clearIncomeInput,
    clearExpenseInput
} from "../views/formView.js";

import {
    displayTransaction,
    updateTransactionValue,
    transactionTable
} from "../views/transactionView.js";
import { displayBalance } from "../views/summaryView.js";

// Utils
import { getCurrentDate } from "../../../shared/utils/date.js";

export function initializeTransactionController() {

    // Initialize balance generator
    const totalGenerator = calculate();
    totalGenerator.next();
    const editDialog = document.getElementById("edit-transaction-dialog");
    const editForm = document.getElementById("edit-transaction-form");
    const editValueInput = document.getElementById("edit-transaction-value");
    const editType = document.getElementById("edit-transaction-type");
    const editDate = document.getElementById("edit-transaction-date");
    const editError = document.getElementById("edit-amount-error");
    let activeTransactionRow = null;

    // Show income and expense options
    buttonAdd.addEventListener("click", event => {
        event.preventDefault();
        toggleAddOptions();
    });

    // Show income form
    buttonIncome.addEventListener("click", event => {
        event.preventDefault();
        showIncomeForm();
    });

    // Show expense form
    buttonExpense.addEventListener("click", event => {
        event.preventDefault();
        showExpenseForm();
    });

    // Send transaction
    buttonSend.forEach(button =>
        button.addEventListener("click", event => {
            event.preventDefault();

            const incomeValue = getIncomeValue();
            const expenseValue = getExpenseValue();

            let validate = false;

            // Validate income
            if (isValidTransactionValue(incomeValue)) {
                const income = createTransaction(
                    "income",
                    getCurrentDate(),
                    incomeValue,
                );

                displayTransaction(income);
                clearIncomeInput();

                validate = true;
            }

            // Validate expense
            if (isValidTransactionValue(expenseValue)) {
                const expense = createTransaction(
                    "expense",
                    getCurrentDate(),
                    expenseValue,
                );

                displayTransaction(expense);
                clearExpenseInput();

                validate = true;
            }

            // Update balance
            if (validate) {
                const nextTotal = totalGenerator.next({
                    income: incomeValue,
                    expense: expenseValue
                }).value;

                displayBalance(nextTotal);
                returnToAddButton();
            }
        }));

    transactionTable.addEventListener("click", (event) => {
        const optionsButton = event.target.closest(".button-edit");
        if (!optionsButton) {
            return;
        }

        const transactionRow = optionsButton.closest("tr");
        if (!transactionRow) {
            console.error("Transaction options button is not inside a transaction row.");
            return;
        }

        const { type, date, value } = transactionRow.dataset;
        const currentValue = Number(value);
        if (
            (type !== "income" && type !== "expense")
            || !date
            || !isValidTransactionValue(currentValue)
        ) {
            console.error("Transaction row is missing data required for editing.");
            return;
        }

        activeTransactionRow = transactionRow;
        editType.textContent = type === "income" ? "Income" : "Expense";
        editDate.textContent = date;
        editValueInput.value = String(currentValue);
        editError.textContent = "";
        editError.classList.add("hidden");
        editDialog.showModal();
    });

    editForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!activeTransactionRow) {
            editError.textContent = "Select a transaction before saving.";
            editError.classList.remove("hidden");
            return;
        }

        const newValue = Number(editValueInput.value);
        if (!isValidTransactionValue(newValue)) {
            editError.textContent = "Enter an amount greater than 0 and no more than 1,000,000,000.";
            editError.classList.remove("hidden");
            editValueInput.focus();
            return;
        }

        const previousValue = Number(activeTransactionRow.dataset.value);
        const difference = newValue - previousValue;
        const balanceDifference = activeTransactionRow.dataset.type === "income"
            ? difference
            : -difference;
        const nextTotal = totalGenerator.next({
            income: Math.max(balanceDifference, 0),
            expense: Math.max(-balanceDifference, 0)
        }).value;

        updateTransactionValue(activeTransactionRow, newValue);
        displayBalance(nextTotal);
        editDialog.close();
    });

    editValueInput.addEventListener("input", () => {
        editError.textContent = "";
        editError.classList.add("hidden");
    });

    document.getElementById("cancel-edit").addEventListener("click", () => {
        editDialog.close();
    });

    document.getElementById("close-edit-dialog").addEventListener("click", () => {
        editDialog.close();
    });

    editDialog.addEventListener("close", () => {
        activeTransactionRow = null;
    });
}