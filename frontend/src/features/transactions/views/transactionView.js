import {
    formatTransactionDate,
    normalizeTransactionDate,
    PAYMENT_METHOD_LABELS
} from "../models/transactionModel.js";

//====================================
// Transaction table behavior imports
//====================================
export const transactionTable = document.getElementById("transaction-body"); // Export transaction table for controller event delegation
export const editDialog = document.getElementById("edit-transaction-dialog");
const deleteTransactionDialog = document.getElementById("delete-transaction-dialog");
const deleteTransactionMessage = document.getElementById("delete-transaction-message");
export const editForm = document.getElementById("edit-transaction-form");
export const cancelEditButton = document.getElementById("cancel-edit");
export const closeEditButton = document.getElementById("close-edit-dialog");

export const editValueInput = document.getElementById("edit-transaction-value");
const editDescriptionInput = document.getElementById("edit-transaction-description");
const editPaymentMethod = document.getElementById("edit-transaction-payment-method");
const editCategorySelect = document.getElementById("edit-transaction-category");
const editAccountSelect = document.getElementById("edit-transaction-account");
const editLabelOptions = document.getElementById("edit-transaction-labels");
const editType = document.getElementById("edit-transaction-type");
const editDate = document.getElementById("edit-transaction-date");
const editError = document.getElementById("edit-transaction-error");

// Create a new transition card using a <table>
export function displayTransaction(
    transaction,
    accounts = [],
    labels = [],
    categories = []
) {
    const row = document.createElement("tr") // Create a row
    row.dataset.id = transaction.id;
    row.dataset.type = transaction.type;
    row.dataset.date = transaction.date;
    row.dataset.value = transaction.value;
    row.dataset.description = transaction.description || "";
    row.dataset.paymentMethod = transaction.paymentMethod || "";

    const typeCell  = document.createElement("td"); // Create a transaction type
    typeCell.classList.add(transaction.type);

    const typeLabel = document.createElement("span");
    typeLabel.classList.add("transaction-type-label");
    typeLabel.textContent = transaction.type === "income" ? "Income" : "Expense";
    typeCell.appendChild(typeLabel);
    if (transaction.description) {
        const description = document.createElement("span");
        description.classList.add("transaction-description");
        description.textContent = transaction.description;
        typeCell.appendChild(description);
    }

    const valueCell = document.createElement("td"); // Value of transaction
    valueCell.classList.add(transaction.type, "transaction-value")
    valueCell.textContent = `R$${transaction.value}`

    const dateCell = document.createElement("td"); // Date of transaction
    dateCell.textContent = formatTransactionDate(transaction.date);
    dateCell.classList.add(
        "transaction-date-cell",
        transaction.type
    );

    const paymentCell = document.createElement("td");
    paymentCell.classList.add("transaction-payment-cell");
    paymentCell.textContent = PAYMENT_METHOD_LABELS[transaction.paymentMethod]
        || "Not specified";
    
    // Category column
    const categoryCell = document.createElement("td"); 
    categoryCell.classList.add("transaction-category-cell");
    renderTransactionCategory(categoryCell, transaction.categoryId, categories);

    // Account column
    const accountCell = document.createElement("td");
    accountCell.classList.add("transaction-account-cell");
    const account = accounts.find(item => item.id === transaction.accountId);
    accountCell.textContent = account ? account.name : "No account";

    // Label column
    const labelsCell = document.createElement("td");
    labelsCell.classList.add("transaction-label-cell");
    transaction.labelIds.forEach(labelId => {
        const label = labels.find(item => item.id === labelId);
        if (!label) {
            return;
        }

        const labelChip = document.createElement("span");
        labelChip.classList.add("transaction-label-chip");
        labelChip.style.setProperty("--label-color", label.color);
        labelChip.textContent = label.name;
        labelsCell.appendChild(labelChip);
    });
    if (labelsCell.childElementCount === 0) {
        labelsCell.textContent = "No labels";
    }

    const actionCell = document.createElement("td");
    actionCell.classList.add("transaction-actions");

    const optionsButton = document.createElement("button");
    optionsButton.type = "button";
    optionsButton.setAttribute("aria-label", "Transaction options");
    optionsButton.setAttribute("aria-expanded", "false");
    optionsButton.classList.add("button-options");
    optionsButton.textContent = "...";

    const optionsMenu = document.createElement("div");
    optionsMenu.id = `transaction-menu-${transaction.id}`;
    optionsMenu.classList.add("transaction-options-menu", "hidden");
    optionsMenu.setAttribute("aria-label", "Transaction actions");
    optionsButton.setAttribute("aria-controls", optionsMenu.id);

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.classList.add("transaction-action-edit");
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.classList.add("transaction-action-delete");
    deleteButton.textContent = "Delete";

    optionsMenu.append(editButton, deleteButton);
    actionCell.append(optionsButton, optionsMenu);
    
    // Append all of cells to table
    row.append(
        typeCell,
        valueCell,
        dateCell,
        paymentCell,
        categoryCell,
        accountCell,
        labelsCell,
        actionCell
    );

    transactionTable.appendChild(row); // Append the transition config to <tbody>
}

export function renderTransactions(
    transactions,
    accounts = [],
    labels = [],
    categories = [],
    emptyMessage = "No transactions yet. Add income or an expense to get started."
) {
    transactionTable.replaceChildren();
    transactions.forEach(transaction =>
        displayTransaction(transaction, accounts, labels, categories)
    );
    document.getElementById("transaction-empty-message").textContent =
        emptyMessage;
}

// Ope the transaction editor. Uses same logic and layout when you are adding a new transaction. The transaction identifier are got and used to update the current
export function showTransactionEditor(transaction, accounts, labels = []) {
    editType.textContent = transaction.type === "income" ? "Income" : "Expense";
    editDescriptionInput.value = transaction.description || "";
    editDate.value = normalizeTransactionDate(transaction.date) || "";
    editPaymentMethod.value = transaction.paymentMethod || "other";
    editValueInput.value = String(transaction.value);
    editCategorySelect.value = transaction.categoryId || "";
    editAccountSelect.replaceChildren();
    const unassignedOption = document.createElement("option");
    unassignedOption.value = "";
    unassignedOption.textContent = "No account";
    editAccountSelect.appendChild(unassignedOption);
    accounts.forEach(account => {
        const option = document.createElement("option");
        option.value = account.id;
        option.textContent = account.name;
        editAccountSelect.appendChild(option);
    });
    editAccountSelect.value = transaction.accountId || "";
    updateTransactionEditLabelOptions(labels, transaction.labelIds);
    clearTransactionEditError();
    editDialog.showModal();
}

// Uses same logic and layout when you are adding a new label. The label identifier are got and used to update the current.
export function updateTransactionEditLabelOptions(labels, selectedLabelIds = []) {
    const selectedIds = new Set(selectedLabelIds);
    editLabelOptions.replaceChildren();

    if (labels.length === 0) {
        const emptyMessage = document.createElement("span");
        emptyMessage.classList.add("transaction-label-empty");
        emptyMessage.textContent = "No labels available.";
        editLabelOptions.appendChild(emptyMessage);
        return;
    }

    labels.forEach(label => {
        const option = document.createElement("label");
        option.classList.add("transaction-label-option");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = label.id;
        checkbox.checked = selectedIds.has(label.id);

        const name = document.createElement("span");
        name.textContent = label.name;
        name.style.setProperty("--label-color", label.color);

        option.append(checkbox, name);
        editLabelOptions.appendChild(option);
    });
}

//=======================
// Got identifiers
//=======================
export function getTransactionEditValue() {
    return Number(editValueInput.value);
}

export function getTransactionEditDescription() {
    return editDescriptionInput.value.trim();
}

export function getTransactionEditDate() {
    return editDate.value;
}

export function getTransactionEditPaymentMethod() {
    return editPaymentMethod.value;
}

export function getTransactionEditCategoryId() {
    return editCategorySelect.value || null;
}

export function getTransactionEditAccountId() {
    return editAccountSelect.value || null;
}

export function getTransactionEditLabelIds() {
    return Array.from(
        editLabelOptions.querySelectorAll("input:checked"),
        input => input.value
    );
}

// Get values and update using table behavior
export function updateTransactionRow(
    transaction,
    accounts,
    labels = [],
    categories = []
) {
    const row = Array.from(transactionTable.querySelectorAll("tr"))
        .find(item => item.dataset.id === transaction.id);
    if (!row) {
        console.error("Transaction row was not found for the updated transaction.");
        return;
    }

    const valueCell = row.querySelector(".transaction-value");
    valueCell.textContent = `R$${transaction.value}`;
    row.dataset.value = transaction.value;
    row.dataset.date = transaction.date;
    row.dataset.description = transaction.description || "";
    row.dataset.paymentMethod = transaction.paymentMethod || "";

    const typeCell = row.children[0];
    const existingDescription = typeCell.querySelector(".transaction-description");
    if (transaction.description) {
        const description = existingDescription || document.createElement("span");
        description.classList.add("transaction-description");
        description.textContent = transaction.description;
        if (!existingDescription) {
            typeCell.appendChild(description);
        }
    } else if (existingDescription) {
        existingDescription.remove();
    }
    row.querySelector(".transaction-date-cell").textContent =
        formatTransactionDate(transaction.date);
    row.querySelector(".transaction-payment-cell").textContent =
        PAYMENT_METHOD_LABELS[transaction.paymentMethod] || "Not specified";
    renderTransactionCategory(
        row.querySelector(".transaction-category-cell"),
        transaction.categoryId,
        categories
    );
    const accountCell = row.querySelector(".transaction-account-cell");
    const account = accounts.find(item => item.id === transaction.accountId);
    accountCell.textContent = account ? account.name : "No account";

    const labelsCell = row.querySelector(".transaction-label-cell");
    labelsCell.replaceChildren();
    transaction.labelIds.forEach(labelId => {
        const label = labels.find(item => item.id === labelId);
        if (!label) {
            return;
        }

        const labelChip = document.createElement("span");
        labelChip.classList.add("transaction-label-chip");
        labelChip.style.setProperty("--label-color", label.color);
        labelChip.textContent = label.name;
        labelsCell.appendChild(labelChip);
    });
    if (labelsCell.childElementCount === 0) {
        labelsCell.textContent = "No labels";
    }
}

function renderTransactionCategory(cell, categoryId, categories) {
    const category = categories.find(item => item.id === categoryId);
    cell.replaceChildren();

    if (!category) {
        cell.textContent = "Uncategorized";
        return;
    }

    const categoryChip = document.createElement("span");
    categoryChip.classList.add("transaction-category-chip");
    categoryChip.style.setProperty("--category-color", category.color);
    categoryChip.textContent = category.name;
    cell.appendChild(categoryChip);
}

// Empty spaces or invalid values throw a error message (you can find which one on documentation)
export function showTransactionEditError(message) {
    editError.textContent = message;
    editError.classList.remove("hidden");
}

export function clearTransactionEditError() {
    editError.textContent = "";
    editError.classList.add("hidden");
}

export function focusTransactionEditValue() {
    editValueInput.focus();
}

// Visual part to show and hidden the transaction informations
export function toggleTransactionOptions(button) {
    const menu = document.getElementById(button.getAttribute("aria-controls"));
    if (!menu) {
        console.error("Transaction options menu was not found.");
        return;
    }

    const shouldOpen = menu.classList.contains("hidden");
    closeTransactionOptions();
    if (shouldOpen) {
        menu.classList.remove("hidden");
        button.setAttribute("aria-expanded", "true");
    }
}


export function closeTransactionOptions() {
    transactionTable.querySelectorAll(".transaction-options-menu").forEach(menu => {
        menu.classList.add("hidden");
    });
    transactionTable.querySelectorAll(".button-options").forEach(button => {
        button.setAttribute("aria-expanded", "false");
    });
}

// A pop-up to confirm the delete of transaction
export function confirmTransactionDeletion(transaction) {
    const type = transaction.type === "income" ? "income" : "expense";
    deleteTransactionMessage.textContent =
        `Delete this ${type} of R$${transaction.value}?`;
    deleteTransactionDialog.returnValue = "";

    return new Promise(resolve => {
        deleteTransactionDialog.addEventListener("close", () => {
            resolve(deleteTransactionDialog.returnValue === "delete");
        }, { once: true });
        deleteTransactionDialog.showModal();
    });
}

// Remove transaction from table using the id to identify it
export function removeTransactionRow(id) {
    const row = Array.from(transactionTable.querySelectorAll("tr"))
        .find(item => item.dataset.id === id);
    if (!row) {
        console.error("Transaction row was not found for the deleted transaction.");
        return;
    }

    row.remove();
}
