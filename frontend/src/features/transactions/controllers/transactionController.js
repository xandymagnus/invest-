// Models
import { calculate } from "../models/balanceModel.js";
import {
    isValidTransactionValue,
    createTransaction,
    updateTransaction,
    removeTransaction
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
    clearExpenseInput,
    getTransactionCategoryId,
    updateTransactionCategoryOptions
} from "../views/formView.js";

import {
    editDialog,
    editForm,
    editValueInput,
    cancelEditButton,
    closeEditButton,
    displayTransaction,
    transactionTable,
    showTransactionEditor,
    getTransactionEditValue,
    getTransactionEditCategoryId,
    updateTransactionRow,
    showTransactionEditError,
    clearTransactionEditError,
    focusTransactionEditValue,
    toggleTransactionOptions,
    closeTransactionOptions,
    confirmTransactionDeletion,
    removeTransactionRow
} from "../views/transactionView.js";
import { displayBalance } from "../views/summaryView.js";

// Utils
import { getCurrentDate } from "../../../shared/utils/date.js";
import {
    loadTransactions,
    loadCategories,
    saveTransactions
} from "../../../services/storageService.js";

export function initializeTransactionController() {

    const categories = loadCategories();
    updateTransactionCategoryOptions(categories);
    const transactions = loadTransactions();
    let updatedCategoryAssociations = false;
    transactions.forEach(transaction => {
        if (
            transaction.categoryId
            && !categories.some(category => category.id === transaction.categoryId)
        ) {
            transaction.categoryId = null;
            updatedCategoryAssociations = true;
        }
    });
    if (updatedCategoryAssociations) {
        console.warn("Transactions linked to unavailable categories were uncategorized.");
        saveTransactions(transactions);
    }

    transactions.forEach(displayTransaction);
    displayBalance(calculate(transactions));
    let activeTransactionId = null;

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

            const transactionType = button.closest(".add-income")
                ? "income"
                : button.closest(".add-expense")
                    ? "expense"
                    : null;

            if (!transactionType) {
                return;
            }

            const value = transactionType === "income"
                ? getIncomeValue()
                : getExpenseValue();

            if (!isValidTransactionValue(value)) {
                return;
            }

            const transaction = createTransaction(
                transactionType,
                getCurrentDate(),
                value,
                getTransactionCategoryId(button)
            );

            transactions.push(transaction);
            saveTransactions(transactions);
            displayTransaction(transaction);

            if (transactionType === "income") {
                clearIncomeInput();
            } else {
                clearExpenseInput();
            }

            displayBalance(calculate(transactions));
            returnToAddButton();
        }));

    transactionTable.addEventListener("click", (event) => {
        const optionsButton = event.target.closest(".button-options");
        if (optionsButton) {
            toggleTransactionOptions(optionsButton);
            return;
        }

        const editButton = event.target.closest(".transaction-action-edit");
        const deleteButton = event.target.closest(".transaction-action-delete");
        if (!editButton && !deleteButton) {
            return;
        }

        const actionButton = editButton || deleteButton;
        const transactionRow = actionButton.closest("tr");
        if (!transactionRow || !transactionRow.dataset.id) {
            console.error("Transaction action is not inside a transaction row.");
            return;
        }

        const transaction = transactions.find(item =>
            item.id === transactionRow.dataset.id
        );
        if (!transaction) {
            console.error("Transaction was not found for the selected row.");
            return;
        }

        closeTransactionOptions();

        if (deleteButton) {
            if (!confirmTransactionDeletion(transaction)) {
                return;
            }

            const deletedTransaction = removeTransaction(
                transactions,
                transaction.id
            );
            if (!deletedTransaction) {
                console.error("Transaction was not found while deleting it.");
                return;
            }

            removeTransactionRow(deletedTransaction.id);
            saveTransactions(transactions);
            displayBalance(calculate(transactions));
            return;
        }

        activeTransactionId = transaction.id;
        showTransactionEditor(transaction);
    });

    document.addEventListener("click", event => {
        if (!event.target.closest(".transaction-actions")) {
            closeTransactionOptions();
        }
    });

    editForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!activeTransactionId) {
            showTransactionEditError("Select a transaction before saving.");
            return;
        }

        const newValue = getTransactionEditValue();
        const categoryId = getTransactionEditCategoryId();
        if (
            categoryId
            && !categories.some(category => category.id === categoryId)
        ) {
            showTransactionEditError("The selected category could not be found.");
            return;
        }

        const transaction = updateTransaction(
            transactions,
            activeTransactionId,
            newValue,
            categoryId
        );
        if (!transaction) {
            if (!isValidTransactionValue(newValue)) {
                showTransactionEditError(
                    "Enter an amount greater than 0 and no more than 1,000,000,000."
                );
                focusTransactionEditValue();
            } else {
                console.error("Transaction was not found while saving its updated value.");
                showTransactionEditError("The selected transaction could not be found.");
            }
            return;
        }

        updateTransactionRow(transaction);
        saveTransactions(transactions);
        displayBalance(calculate(transactions));
        editDialog.close();
    });

    editValueInput.addEventListener("input", () => {
        clearTransactionEditError();
    });

    cancelEditButton.addEventListener("click", () => {
        editDialog.close();
    });

    closeEditButton.addEventListener("click", () => {
        editDialog.close();
    });

    editDialog.addEventListener("close", () => {
        activeTransactionId = null;
    });
}
