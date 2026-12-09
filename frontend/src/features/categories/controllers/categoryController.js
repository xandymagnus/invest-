

import {
    createCategory,
    isCategoryInUse,
    isCategoryNameAvailable,
    isValidCategoryColor,
    isValidCategoryName,
    removeCategory,
    updateCategory
} from "../models/categoryModel.js";
import {
    cancelCategoryEditButton,
    categoryForm,
    categoryList,
    clearCategoryMessage,
    confirmCategoryDeletion,
    getCategoryFormValues,
    renderCategories,
    resetCategoryForm,
    setCategoryFormValues,
    showCategoryMessage
} from "../views/categoryView.js";
import {
    loadCategories,
    loadTransactions,
    saveCategories
} from "../../../services/storageService.js";

export function initializeCategoryController() {
    const categories = loadCategories();
    const transactions = loadTransactions();
    let activeCategoryId = null;
    renderCategories(categories);

    categoryForm.addEventListener("submit", event => {
        event.preventDefault();

        const { name, color } = getCategoryFormValues();
        if (!isValidCategoryName(name)) {
            showCategoryMessage("Enter a category name.");
            return;
        }
        if (!isValidCategoryColor(color)) {
            showCategoryMessage("Choose a valid category color.");
            return;
        }
        if (!isCategoryNameAvailable(categories, name, activeCategoryId)) {
            showCategoryMessage("A category with this name already exists.");
            return;
        }

        if (activeCategoryId) {
            const category = updateCategory(categories, activeCategoryId, name, color);
            if (!category) {
                showCategoryMessage("The category could not be updated.");
                return;
            }

            const saved = saveCategories(categories);
            renderCategories(categories);
            activeCategoryId = null;
            resetCategoryForm();
            showCategoryMessage(
                saved
                    ? "Category updated."
                    : "Category updated for this session, but could not be saved.",
                saved ? "success" : "error"
            );
            return;
        }

        const category = createCategory(categories, name, color);
        if (!category) {
            showCategoryMessage("The category could not be created.");
            return;
        }

        categories.push(category);
        const saved = saveCategories(categories);
        renderCategories(categories);
        resetCategoryForm();
        showCategoryMessage(
            saved
                ? "Category created."
                : "Category created for this session, but could not be saved.",
            saved ? "success" : "error"
        );
    });

    cancelCategoryEditButton.addEventListener("click", () => {
        activeCategoryId = null;
        resetCategoryForm();
    });

    categoryList.addEventListener("click", event => {
        const editButton = event.target.closest(".category-edit");
        const deleteButton = event.target.closest(".category-delete");
        if (!editButton && !deleteButton) {
            return;
        }

        const actionButton = editButton || deleteButton;
        const row = actionButton.closest("tr");
        const category = row
            ? categories.find(item => item.id === row.dataset.id)
            : null;
        if (!category) {
            console.error("Category was not found for the selected action.");
            showCategoryMessage("The selected category could not be found.");
            return;
        }

        if (editButton) {
            activeCategoryId = category.id;
            setCategoryFormValues(category);
            return;
        }

        if (isCategoryInUse(transactions, category.id)) {
            showCategoryMessage(
                "This category is used by transactions. Reassign or clear it before deleting the category."
            );
            return;
        }
        if (!confirmCategoryDeletion(category)) {
            clearCategoryMessage();
            return;
        }

        const deletedCategory = removeCategory(categories, category.id, transactions);
        if (!deletedCategory) {
            console.error("Category could not be removed from the collection.");
            showCategoryMessage("The category could not be deleted.");
            return;
        }

        const saved = saveCategories(categories);
        renderCategories(categories);
        if (activeCategoryId === deletedCategory.id) {
            activeCategoryId = null;
            resetCategoryForm();
        }
        showCategoryMessage(
            saved
                ? "Category deleted."
                : "Category deleted for this session, but could not be saved.",
            saved ? "success" : "error"
        );
    });
}

initializeCategoryController();