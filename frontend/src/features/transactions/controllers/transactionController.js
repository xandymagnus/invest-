//=====================
// MODELS IMPORTS
//=====================
import { calculate } from "../models/balanceModel.js";
import {
    isValidTransactionValue,
    isValidPaymentMethod,
    isValidTransactionDescription,
    normalizeTransactionDate,
    createTransaction,
    updateTransaction,
    removeTransaction
} from "../models/transactionModel.js";

//=====================
// VIEWS IMPORTS
//=====================
import {
    buttonAdd,
    buttonIncome,
    buttonExpense,
    buttonBack,
    buttonSend,
    toggleAddOptions,
    showIncomeForm,
    showExpenseForm,
    returnToAddOptions,
    returnToAddButton,
    getIncomeValue,
    getExpenseValue,
    initializeTransactionForm,
    clearIncomeInput,
    clearExpenseInput,
    getTransactionDescription,
    getTransactionDate,
    getTransactionPaymentMethod,
    getTransactionCategoryId,
    updateTransactionCategoryOptions,
    getTransactionAccountId,
    updateTransactionAccountOptions,
    getTransactionLabelIds,
    updateTransactionLabelOptions
} from "../views/formView.js";

import {
    editDialog,
    editForm,
    editValueInput,
    cancelEditButton,
    closeEditButton,
    renderTransactions,
    transactionTable,
    showTransactionEditor,
    getTransactionEditValue,
    getTransactionEditDescription,
    getTransactionEditDate,
    getTransactionEditPaymentMethod,
    getTransactionEditCategoryId,
    getTransactionEditAccountId,
    getTransactionEditLabelIds,
    updateTransactionEditLabelOptions,
    showTransactionEditError,
    clearTransactionEditError,
    focusTransactionEditValue,
    toggleTransactionOptions,
    closeTransactionOptions,
    confirmTransactionDeletion,
} from "../views/transactionView.js";
import { displayBalance } from "../views/summaryView.js";
import {
    initializeMonthlyOverview,
    displayMonthlyOverview
} from "../views/monthlyOverviewView.js";
import {
    calculateMonthlyOverview,
    getCurrentMonth
} from "../models/monthlyOverviewModel.js";
import { filterTransactions } from "../../search/models/transactionFilterModel.js";
import { initializeSearchController } from "../../search/controllers/searchController.js";

//=====================
// UTILS IMPORT
//=====================
import { getCurrentDate } from "../../../shared/utils/date.js";

//=====================
// SERVICES IMPORTS
//=====================
import {
    loadTransactions,
    loadCategories,
    loadAccounts,
    loadLabels,
    saveTransactions
} from "../../../services/storageService.js";

export function initializeTransactionController() {
    initializeTransactionForm(getCurrentDate());

    // Load features
    const categories = loadCategories();
    updateTransactionCategoryOptions(categories);
    const accounts = loadAccounts();
    updateTransactionAccountOptions(accounts);
    const labels = loadLabels();
    updateTransactionLabelOptions(labels);
    updateTransactionEditLabelOptions(labels);
    const transactions = loadTransactions();
    let updatedAssociations = false;
    transactions.forEach(transaction => {
        if (
            transaction.categoryId
            && !categories.some(category => category.id === transaction.categoryId)
        ) {
            transaction.categoryId = null;
            updatedAssociations = true;
        }
        if (
            transaction.accountId
            && !accounts.some(account => account.id === transaction.accountId)
        ) {
            transaction.accountId = null;
            updatedAssociations = true;
        }
        const validLabelIds = transaction.labelIds.filter(labelId =>
            labels.some(label => label.id === labelId)
        );
        if (validLabelIds.length !== transaction.labelIds.length) {
            transaction.labelIds = validLabelIds;
            updatedAssociations = true;
        }
    });
    if (updatedAssociations) {
        console.warn("Transactions linked to unavailable categories, accounts, or labels were unassigned.");
        saveTransactions(transactions);
    }

    displayBalance(calculate(transactions));
    let selectedMonth = getCurrentMonth();
    initializeMonthlyOverview(selectedMonth, month => {
        selectedMonth = month;
        displayMonthlyOverview(
            calculateMonthlyOverview(transactions, month),
            month
        );
    });
    const renderMonthlyOverview = () => {
        displayMonthlyOverview(
            calculateMonthlyOverview(transactions, selectedMonth),
            selectedMonth
        );
    };
    let transactionFilters = {};
    const renderTransactionList = (visibleTransactions = filterTransactions(
        transactions,
        transactionFilters
    )) => {
        renderTransactions(
            visibleTransactions,
            accounts,
            labels,
            categories,
            transactions.length > 0 && visibleTransactions.length === 0
                ? "No transactions match these filters."
                : "No transactions yet. Add income or an expense to get started."
        );
    };
    initializeSearchController({
        transactions,
        accounts,
        categories,
        labels,
        onFiltersChange: (filters, filteredTransactions) => {
            transactionFilters = filters;
            renderTransactionList(filteredTransactions);
        }
    });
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

    buttonBack.forEach(button =>
        button.addEventListener("click", event => {
            event.preventDefault();
            returnToAddOptions();
        }));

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
            const description = getTransactionDescription(button);
            const date = getTransactionDate(button);
            const paymentMethod = getTransactionPaymentMethod(button);

            if (
                !isValidTransactionValue(value)
                || !normalizeTransactionDate(date)
                || !isValidTransactionDescription(description)
                || !isValidPaymentMethod(paymentMethod)
            ) {
                return;
            }

            const transaction = createTransaction(
                transactionType,
                date,
                value,
                getTransactionCategoryId(button),
                getTransactionAccountId(button),
                getTransactionLabelIds(button),
                description,
                paymentMethod
            );

            transactions.push(transaction);
            saveTransactions(transactions);
            renderTransactionList();

            if (transactionType === "income") {
                clearIncomeInput();
            } else {
                clearExpenseInput();
            }

            displayBalance(calculate(transactions));
            renderMonthlyOverview();
            returnToAddButton();
        }));

    transactionTable.addEventListener("click", async (event) => {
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
            if (!await confirmTransactionDeletion(transaction)) {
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

            renderTransactionList();
            saveTransactions(transactions);
            displayBalance(calculate(transactions));
            renderMonthlyOverview();
            return;
        }

        activeTransactionId = transaction.id;
        showTransactionEditor(transaction, accounts, labels);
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
        const description = getTransactionEditDescription();
        const date = getTransactionEditDate();
        const paymentMethod = getTransactionEditPaymentMethod();
        const categoryId = getTransactionEditCategoryId();
        const accountId = getTransactionEditAccountId();
        const labelIds = getTransactionEditLabelIds();
        if (
            categoryId
            && !categories.some(category => category.id === categoryId)
        ) {
            showTransactionEditError("The selected category could not be found.");
            return;
        }
        if (
            accountId
            && !accounts.some(account => account.id === accountId)
        ) {
            showTransactionEditError("The selected account could not be found.");
            return;
        }
        if (labelIds.some(labelId => !labels.some(label => label.id === labelId))) {
            showTransactionEditError("One or more selected labels could not be found.");
            return;
        }
        if (!normalizeTransactionDate(date)) {
            showTransactionEditError("Select a valid transaction date.");
            return;
        }
        if (!isValidTransactionDescription(description)) {
            showTransactionEditError("Description must be 200 characters or fewer.");
            return;
        }
        if (!isValidPaymentMethod(paymentMethod)) {
            showTransactionEditError("Select a valid payment method.");
            return;
        }

        const transaction = updateTransaction(
            transactions,
            activeTransactionId,
            newValue,
            categoryId,
            accountId,
            labelIds,
            description,
            date,
            paymentMethod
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

        renderTransactionList();
        saveTransactions(transactions);
        displayBalance(calculate(transactions));
        renderMonthlyOverview();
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
