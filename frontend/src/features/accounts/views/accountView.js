export const accountForm = document.getElementById("account-form");
export const cancelAccountEditButton = document.getElementById("cancel-account-edit");
export const accountList = document.getElementById("account-list");

const accountNameInput = document.getElementById("account-name");
const accountTypeInput = document.getElementById("account-type");
const accountInitialBalanceInput = document.getElementById("account-initial-balance");
const accountColorInput = document.getElementById("account-color");
const accountSubmitButton = document.getElementById("account-submit");
const accountFeedback = document.getElementById("account-feedback");

const accountTypeLabels = {
    checking: "Checking",
    savings: "Savings",
    cash: "Cash",
    wallet: "Digital wallet",
    other: "Other"
};

export function getAccountFormValues() {
    return {
        name: accountNameInput.value,
        type: accountTypeInput.value,
        initialBalance: Number(accountInitialBalanceInput.value),
        color: accountColorInput.value
    };
}

export function renderAccounts(accounts, transactions) {
    accountList.replaceChildren();

    if (accounts.length === 0) {
        const row = document.createElement("tr");
        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 6;
        emptyCell.classList.add("account-empty-state");
        emptyCell.textContent = "No accounts yet. Create one to get started.";
        row.appendChild(emptyCell);
        accountList.appendChild(row);
        return;
    }

    accounts.forEach(account => {
        const row = document.createElement("tr");
        row.dataset.id = account.id;

        const nameCell = document.createElement("td");
        const accountName = document.createElement("span");
        accountName.classList.add("account-name");
        accountName.style.setProperty("--account-color", account.color);
        accountName.textContent = account.name;
        nameCell.appendChild(accountName);

        const typeCell = document.createElement("td");
        typeCell.textContent = accountTypeLabels[account.type];

        const initialBalanceCell = document.createElement("td");
        initialBalanceCell.textContent = `R$ ${account.initialBalance.toFixed(2)}`;

        const currentBalanceCell = document.createElement("td");
        currentBalanceCell.classList.add("account-balance");
        currentBalanceCell.textContent =
            `R$ ${calculateAccountBalance(account, transactions).toFixed(2)}`;

        const colorCell = document.createElement("td");
        colorCell.classList.add("account-color-cell");
        colorCell.textContent = account.color;

        const actionsCell = document.createElement("td");
        actionsCell.classList.add("account-actions");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.classList.add("secondary-button", "account-edit");
        editButton.textContent = "Edit";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("secondary-button", "account-delete");
        deleteButton.textContent = "Delete";

        actionsCell.append(editButton, deleteButton);
        row.append(nameCell, typeCell, initialBalanceCell, currentBalanceCell, colorCell, actionsCell);
        accountList.appendChild(row);
    });
}

export function setAccountFormValues(account) {
    accountNameInput.value = account.name;
    accountTypeInput.value = account.type;
    accountInitialBalanceInput.value = String(account.initialBalance);
    accountColorInput.value = account.color;
    accountSubmitButton.textContent = "Save changes";
    cancelAccountEditButton.classList.remove("hidden");
    clearAccountMessage();
    accountNameInput.focus();
}

export function resetAccountForm() {
    accountForm.reset();
    accountSubmitButton.textContent = "Create account";
    cancelAccountEditButton.classList.add("hidden");
    clearAccountMessage();
}

export function showAccountMessage(message, type = "error") {
    accountFeedback.textContent = message;
    accountFeedback.classList.remove("hidden", "category-message-error", "category-message-success");
    accountFeedback.classList.add(
        type === "success" ? "category-message-success" : "category-message-error"
    );
}

export function clearAccountMessage() {
    accountFeedback.textContent = "";
    accountFeedback.classList.add("hidden");
    accountFeedback.classList.remove("category-message-error", "category-message-success");
}

export function confirmAccountDeletion(account, linkedTransactionCount) {
    const transactionMessage = linkedTransactionCount === 0
        ? "No transactions are linked to it."
        : `${linkedTransactionCount} linked transaction(s) will be preserved without an account.`;
    return window.confirm(`Delete the "${account.name}" account? ${transactionMessage}`);
}
import { calculateAccountBalance } from "../models/accountModel.js";
