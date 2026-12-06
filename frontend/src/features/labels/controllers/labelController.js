import {
    createLabel,
    isLabelInUse,
    isLabelNameAvailable,
    isValidLabelColor,
    isValidLabelName,
    removeLabel,
    updateLabel
} from "../models/labelModel.js";
import {
    cancelLabelEditButton,
    clearLabelMessage,
    confirmLabelDeletion,
    getLabelFormValues,
    labelForm,
    labelList,
    renderLabels,
    resetLabelForm,
    setLabelFormValues,
    showLabelMessage
} from "../views/labelView.js";
import {
    loadLabels,
    loadTransactions,
    saveLabels,
    saveTransactions
} from "../../../services/storageService.js";

export function initializeLabelController() {
    const labels = loadLabels();
    const transactions = loadTransactions();
    let activeLabelId = null;
    renderLabels(labels);

    labelForm.addEventListener("submit", event => {
        event.preventDefault();

        const { name, color } = getLabelFormValues();
        if (!isValidLabelName(name)) {
            showLabelMessage("Enter a label name.");
            return;
        }
        if (!isValidLabelColor(color)) {
            showLabelMessage("Choose a valid label color.");
            return;
        }
        if (!isLabelNameAvailable(labels, name, activeLabelId)) {
            showLabelMessage("A label with this name already exists.");
            return;
        }

        if (activeLabelId) {
            const label = updateLabel(labels, activeLabelId, name, color);
            if (!label) {
                showLabelMessage("The label could not be updated.");
                return;
            }

            const saved = saveLabels(labels);
            renderLabels(labels);
            activeLabelId = null;
            resetLabelForm();
            showLabelMessage(
                saved
                    ? "Label updated."
                    : "Label updated for this session, but could not be saved.",
                saved ? "success" : "error"
            );
            return;
        }

        const label = createLabel(labels, name, color);
        if (!label) {
            showLabelMessage("The label could not be created.");
            return;
        }

        labels.push(label);
        const saved = saveLabels(labels);
        renderLabels(labels);
        resetLabelForm();
        showLabelMessage(
            saved
                ? "Label created."
                : "Label created for this session, but could not be saved.",
            saved ? "success" : "error"
        );
    });

    cancelLabelEditButton.addEventListener("click", () => {
        activeLabelId = null;
        resetLabelForm();
    });

    labelList.addEventListener("click", event => {
        const editButton = event.target.closest(".label-edit");
        const deleteButton = event.target.closest(".label-delete");
        if (!editButton && !deleteButton) {
            return;
        }

        const actionButton = editButton || deleteButton;
        const row = actionButton.closest("tr");
        const label = row
            ? labels.find(item => item.id === row.dataset.id)
            : null;
        if (!label) {
            console.error("Label was not found for the selected action.");
            showLabelMessage("The selected label could not be found.");
            return;
        }

        if (editButton) {
            activeLabelId = label.id;
            setLabelFormValues(label);
            return;
        }

        const linkedTransactions = transactions.filter(transaction =>
            transaction.labelIds.includes(label.id)
        );
        const labelIsInUse = isLabelInUse(transactions, label.id);
        if (!confirmLabelDeletion(label, linkedTransactions.length)) {
            clearLabelMessage();
            return;
        }

        const updatedTransactions = transactions.map(transaction => ({
            ...transaction,
            labelIds: transaction.labelIds.filter(id => id !== label.id)
        }));
        if (
            labelIsInUse
            && !saveTransactions(updatedTransactions)
        ) {
            showLabelMessage("The label was not deleted because its transactions could not be updated.");
            return;
        }

        const updatedLabels = labels.filter(item => item.id !== label.id);
        if (!saveLabels(updatedLabels)) {
            if (linkedTransactions.length > 0) {
                transactions.splice(0, transactions.length, ...updatedTransactions);
            }
            showLabelMessage(
                linkedTransactions.length > 0
                    ? "Transactions were preserved without this label, but the label could not be deleted."
                    : "The label could not be deleted."
            );
            return;
        }

        if (linkedTransactions.length > 0) {
            transactions.splice(0, transactions.length, ...updatedTransactions);
        }
        const deletedLabel = removeLabel(labels, label.id);
        if (!deletedLabel) {
            console.error("Label could not be removed from the collection.");
            showLabelMessage("The label could not be deleted.");
            return;
        }

        renderLabels(labels);
        if (activeLabelId === deletedLabel.id) {
            activeLabelId = null;
            resetLabelForm();
        }
        showLabelMessage(
            linkedTransactions.length > 0
                ? "Label deleted; linked transactions were preserved without this label."
                : "Label deleted.",
            "success"
        );
    });
}

initializeLabelController();