//=====================
// MODELS IMPORTS
//=====================
import {
    createAccount,
    isAccountNameAvailable,
    isValidAccountBalance,
    isValidAccountColor,
    isValidAccountName,
    isValidAccountType,
    removeAccount,
    updateAccount
} from "../models/accountModel.js";

//=====================
// VIEWS IMPORTS
//=====================
import {
    accountForm,
    accountList,
    cancelAccountEditButton,
    clearAccountMessage,
    confirmAccountDeletion,
    getAccountFormValues,
    renderAccounts,
    resetAccountForm,
    setAccountFormValues,
    showAccountMessage
} from "../views/accountView.js";

//=====================
// SERVICES IMPORTS
//=====================
import {
    loadAccounts,
    loadTransactions,
    saveAccounts,
    saveTransactions
} from "../../../services/storageService.js";

export function initializeAccountController() {
    const accounts = loadAccounts();
    const transactions = loadTransactions();
    let activeAccountId = null;
    let clearedInvalidAssociations = false;

    transactions.forEach(transaction => {
        if (
            transaction.accountId
            && !accounts.some(account => account.id === transaction.accountId)
        ) {
            transaction.accountId = null;
            clearedInvalidAssociations = true;
        }
    });
    if (clearedInvalidAssociations) {
        console.warn("Transactions linked to unavailable accounts were unassigned.");
        saveTransactions(transactions);
    }

    renderAccounts(accounts, transactions);

    accountForm.addEventListener("submit", event => {
        event.preventDefault();

        const { name, type, initialBalance, color } = getAccountFormValues();
        if (!isValidAccountName(name)) {
            showAccountMessage("Enter an account name.");
            return;
        }
        if (!isAccountNameAvailable(accounts, name, activeAccountId)) {
            showAccountMessage("An account with this name already exists.");
            return;
        }
        if (!isValidAccountType(type)) {
            showAccountMessage("Choose a valid account type.");
            return;
        }
        if (!isValidAccountBalance(initialBalance)) {
            showAccountMessage("Enter a non-negative initial balance.");
            return;
        }
        if (!isValidAccountColor(color)) {
            showAccountMessage("Choose a valid account color.");
            return;
        }

        if (activeAccountId) {
            const account = updateAccount(
                accounts,
                activeAccountId,
                name,
                type,
                initialBalance,
                color
            );
            if (!account) {
                showAccountMessage("The account could not be updated.");
                return;
            }

            const saved = saveAccounts(accounts);
            renderAccounts(accounts, transactions);
            activeAccountId = null;
            resetAccountForm();
            showAccountMessage(
                saved
                    ? "Account updated."
                    : "Account updated for this session, but could not be saved.",
                saved ? "success" : "error"
            );
            return;
        }

        const account = createAccount(accounts, name, type, initialBalance, color);
        if (!account) {
            showAccountMessage("The account could not be created.");
            return;
        }

        accounts.push(account);
        const saved = saveAccounts(accounts);
        renderAccounts(accounts, transactions);
        resetAccountForm();
        showAccountMessage(
            saved
                ? "Account created."
                : "Account created for this session, but could not be saved.",
            saved ? "success" : "error"
        );
    });

    cancelAccountEditButton.addEventListener("click", () => {
        activeAccountId = null;
        resetAccountForm();
    });

    accountList.addEventListener("click", event => {
        const editButton = event.target.closest(".account-edit");
        const deleteButton = event.target.closest(".account-delete");
        if (!editButton && !deleteButton) {
            return;
        }

        const actionButton = editButton || deleteButton;
        const row = actionButton.closest("tr");
        const account = row
            ? accounts.find(item => item.id === row.dataset.id)
            : null;
        if (!account) {
            console.error("Account was not found for the selected action.");
            showAccountMessage("The selected account could not be found.");
            return;
        }

        if (editButton) {
            activeAccountId = account.id;
            setAccountFormValues(account);
            return;
        }

        const linkedTransactionCount = transactions.filter(
            transaction => transaction.accountId === account.id
        ).length;
        if (!confirmAccountDeletion(account, linkedTransactionCount)) {
            clearAccountMessage();
            return;
        }

        const updatedTransactions = transactions.map(transaction =>
            transaction.accountId === account.id
                ? { ...transaction, accountId: null }
                : transaction
        );
        const updatedAccounts = accounts.filter(item => item.id !== account.id);
        if (
            linkedTransactionCount > 0
            && !saveTransactions(updatedTransactions)
        ) {
            showAccountMessage("The account was not deleted because its transactions could not be updated.");
            return;
        }
        if (!saveAccounts(updatedAccounts)) {
            if (linkedTransactionCount > 0) {
                transactions.splice(0, transactions.length, ...updatedTransactions);
                showAccountMessage(
                    "Transactions were preserved without an account, but the account could not be deleted."
                );
                renderAccounts(accounts, transactions);
            } else {
                showAccountMessage("The account could not be deleted.");
            }
            return;
        }

        const deletedAccount = removeAccount(accounts, account.id, transactions);
        if (!deletedAccount) {
            console.error("Account could not be removed from the collection.");
            showAccountMessage("The account could not be deleted.");
            return;
        }

        renderAccounts(accounts, transactions);
        if (activeAccountId === deletedAccount.id) {
            activeAccountId = null;
            resetAccountForm();
        }
        showAccountMessage("Account deleted; linked transactions were preserved without an account.", "success");
    });
}

initializeAccountController();