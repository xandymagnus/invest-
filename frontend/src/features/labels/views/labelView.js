export const labelForm = document.getElementById("label-form");
export const cancelLabelEditButton = document.getElementById("cancel-label-edit");
export const labelList = document.getElementById("label-list");

const labelNameInput = document.getElementById("label-name");
const labelColorInput = document.getElementById("label-color");
const labelSubmitButton = document.getElementById("label-submit");
const labelFeedback = document.getElementById("label-feedback");

export function getLabelFormValues() {
    return {
        name: labelNameInput.value,
        color: labelColorInput.value
    };
}

export function renderLabels(labels) {
    labelList.replaceChildren();

    if (labels.length === 0) {
        const row = document.createElement("tr");
        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 3;
        emptyCell.classList.add("category-empty-state");
        emptyCell.textContent = "No labels yet. Create one to get started.";
        row.appendChild(emptyCell);
        labelList.appendChild(row);
        return;
    }

    labels.forEach(label => {
        const row = document.createElement("tr");
        row.dataset.id = label.id;

        const nameCell = document.createElement("td");
        const labelName = document.createElement("span");
        labelName.classList.add("account-name");
        labelName.style.setProperty("--account-color", label.color);
        labelName.textContent = label.name;
        nameCell.appendChild(labelName);

        const colorCell = document.createElement("td");
        colorCell.classList.add("category-color-cell");
        const colorSwatch = document.createElement("span");
        colorSwatch.classList.add("category-color-swatch");
        colorSwatch.style.backgroundColor = label.color;
        colorSwatch.setAttribute("aria-label", label.color);
        colorCell.appendChild(colorSwatch);
        colorCell.append(` ${label.color}`);

        const actionsCell = document.createElement("td");
        actionsCell.classList.add("category-actions");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.classList.add("secondary-button", "label-edit");
        editButton.textContent = "Edit";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("secondary-button", "label-delete");
        deleteButton.textContent = "Delete";

        actionsCell.append(editButton, deleteButton);
        row.append(nameCell, colorCell, actionsCell);
        labelList.appendChild(row);
    });
}

export function setLabelFormValues(label) {
    labelNameInput.value = label.name;
    labelColorInput.value = label.color;
    labelSubmitButton.textContent = "Save changes";
    cancelLabelEditButton.classList.remove("hidden");
    clearLabelMessage();
    labelNameInput.focus();
}

export function resetLabelForm() {
    labelForm.reset();
    labelSubmitButton.textContent = "Create label";
    cancelLabelEditButton.classList.add("hidden");
    clearLabelMessage();
}

export function showLabelMessage(message, type = "error") {
    labelFeedback.textContent = message;
    labelFeedback.classList.remove(
        "hidden",
        "category-message-error",
        "category-message-success"
    );
    labelFeedback.classList.add(
        type === "success" ? "category-message-success" : "category-message-error"
    );
}

export function clearLabelMessage() {
    labelFeedback.textContent = "";
    labelFeedback.classList.add("hidden");
    labelFeedback.classList.remove("category-message-error", "category-message-success");
}

export function confirmLabelDeletion(label, linkedTransactionCount) {
    const usageMessage = linkedTransactionCount === 0
        ? "No transactions are linked to it."
        : `${linkedTransactionCount} linked transaction(s) will be preserved without this label.`;
    return window.confirm(`Delete the "${label.name}" label? ${usageMessage}`);
}