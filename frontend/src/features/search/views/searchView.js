const searchToggle = document.getElementById("transaction-search-toggle");
const searchPanel = document.getElementById("transaction-search-panel");
const searchForm = document.getElementById("transaction-search-form");
const clearFiltersButton = document.getElementById("clear-transaction-filters");
const categorySelect = document.getElementById("filter-category");
const accountOptions = document.getElementById("filter-account-options");
const labelOptions = document.getElementById("filter-label-options");
const resultCount = document.getElementById("transaction-search-results");

function createCheckboxOption(name, value, labelText) {
    const label = document.createElement("label");
    label.classList.add("transaction-filter-option");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.name = name;
    checkbox.value = value;

    const text = document.createElement("span");
    text.textContent = labelText;
    label.append(checkbox, text);
    return label;
}

export function updateTransactionSearchOptions(accounts, categories, labels) {
    accountOptions.replaceChildren(
        createCheckboxOption("accountIds", "", "No account")
    );
    accounts.forEach(account => {
        accountOptions.appendChild(
            createCheckboxOption("accountIds", account.id, account.name)
        );
    });

    categorySelect.replaceChildren();
    const allCategories = document.createElement("option");
    allCategories.value = "";
    allCategories.textContent = "All categories";
    categorySelect.appendChild(allCategories);

    const uncategorized = document.createElement("option");
    uncategorized.value = "__uncategorized__";
    uncategorized.textContent = "Uncategorized";
    categorySelect.appendChild(uncategorized);
    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category.id;
        option.textContent = category.name;
        categorySelect.appendChild(option);
    });

    labelOptions.replaceChildren();
    labels.forEach(label => {
        labelOptions.appendChild(
            createCheckboxOption("labelIds", label.id, label.name)
        );
    });
    if (labels.length === 0) {
        const emptyMessage = document.createElement("span");
        emptyMessage.classList.add("transaction-filter-empty");
        emptyMessage.textContent = "No labels available.";
        labelOptions.appendChild(emptyMessage);
    }
}

function getSelectedValues(name) {
    return Array.from(
        searchForm.querySelectorAll(`input[name="${name}"]:checked`),
        input => input.value
    );
}

export function getTransactionSearchFilters() {
    const selectedAccounts = getSelectedValues("accountIds");
    const selectedLabels = getSelectedValues("labelIds");
    const minimumValue = searchForm.elements.minimumValue.value;
    const maximumValue = searchForm.elements.maximumValue.value;

    return {
        startDate: searchForm.elements.startDate.value || null,
        endDate: searchForm.elements.endDate.value || null,
        type: searchForm.elements.type.value || null,
        accountIds: selectedAccounts.filter(
            accountId => accountId !== ""
        ),
        includeUnassignedAccount: selectedAccounts.includes(""),
        categoryId: categorySelect.selectedIndex > 1
            ? categorySelect.value
            : null,
        includeUncategorized: categorySelect.selectedIndex === 1,
        labelIds: selectedLabels,
        paymentMethod: searchForm.elements.paymentMethod.value || null,
        minValue: minimumValue === "" ? null : Number(minimumValue),
        maxValue: maximumValue === "" ? null : Number(maximumValue),
        description: searchForm.elements.description.value
    };
}

export function clearTransactionSearchFilters() {
    searchForm.reset();
}

export function toggleTransactionSearchPanel() {
    const isExpanded = searchToggle.getAttribute("aria-expanded") === "true";
    searchPanel.classList.toggle("hidden", isExpanded);
    searchToggle.setAttribute("aria-expanded", String(!isExpanded));
}

export function updateTransactionSearchResultCount(visibleCount, totalCount) {
    const transactionLabel = totalCount === 1 ? "transaction" : "transactions";
    resultCount.textContent =
        `Showing ${visibleCount} of ${totalCount} ${transactionLabel}`;
}

export {
    clearFiltersButton,
    searchForm,
    searchToggle
};