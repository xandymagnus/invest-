export const categoryForm = document.getElementById("category-form");
export const cancelCategoryEditButton = document.getElementById("cancel-category-edit");
export const categoryList = document.getElementById("category-list");

const categoryNameInput = document.getElementById("category-name");
const categoryColorInput = document.getElementById("category-color");
const categorySubmitButton = document.getElementById("category-submit");
const categoryFeedback = document.getElementById("category-feedback");

export function getCategoryFormValues() {
    return {
        name: categoryNameInput.value,
        color: categoryColorInput.value
    };
}

export function renderCategories(categories) {
    categoryList.replaceChildren();

    if (categories.length === 0) {
        const row = document.createElement("tr");
        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 3;
        emptyCell.classList.add("category-empty-state");
        emptyCell.textContent = "No categories yet. Create one to get started.";
        row.appendChild(emptyCell);
        categoryList.appendChild(row);
        return;
    }

    categories.forEach(category => {
        const row = document.createElement("tr");
        row.dataset.id = category.id;

        const nameCell = document.createElement("td");
        nameCell.textContent = category.name;

        const colorCell = document.createElement("td");
        colorCell.classList.add("category-color-cell");
        const colorSwatch = document.createElement("span");
        colorSwatch.classList.add("category-color-swatch");
        colorSwatch.style.backgroundColor = category.color;
        colorSwatch.setAttribute("aria-label", category.color);
        colorCell.appendChild(colorSwatch);
        colorCell.append(` ${category.color}`);

        const actionsCell = document.createElement("td");
        actionsCell.classList.add("category-actions");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.classList.add("secondary-button", "category-edit");
        editButton.textContent = "Edit";

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("secondary-button", "category-delete");
        deleteButton.textContent = "Delete";

        actionsCell.append(editButton, deleteButton);
        row.append(nameCell, colorCell, actionsCell);
        categoryList.appendChild(row);
    });
}

export function setCategoryFormValues(category) {
    categoryNameInput.value = category.name;
    categoryColorInput.value = category.color;
    categorySubmitButton.textContent = "Save changes";
    cancelCategoryEditButton.classList.remove("hidden");
    clearCategoryMessage();
    categoryNameInput.focus();
}

export function resetCategoryForm() {
    categoryForm.reset();
    categorySubmitButton.textContent = "Create category";
    cancelCategoryEditButton.classList.add("hidden");
    clearCategoryMessage();
}

export function showCategoryMessage(message, type = "error") {
    categoryFeedback.textContent = message;
    categoryFeedback.classList.remove("hidden", "category-message-error", "category-message-success");
    categoryFeedback.classList.add(
        type === "success" ? "category-message-success" : "category-message-error"
    );
}

export function clearCategoryMessage() {
    categoryFeedback.textContent = "";
    categoryFeedback.classList.add("hidden");
    categoryFeedback.classList.remove("category-message-error", "category-message-success");
}

export function confirmCategoryDeletion(category) {
    return window.confirm(`Delete the "${category.name}" category?`);
}