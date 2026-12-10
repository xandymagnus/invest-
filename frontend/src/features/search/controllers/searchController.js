import { filterTransactions } from "../models/transactionFilterModel.js";
import {
    clearFiltersButton,
    clearTransactionSearchFilters,
    getTransactionSearchFilters,
    searchForm,
    searchToggle,
    toggleTransactionSearchPanel,
    updateTransactionSearchOptions,
    updateTransactionSearchResultCount
} from "../views/searchView.js";

export function initializeSearchController({
    transactions,
    accounts,
    categories,
    labels,
    onFiltersChange
}) {
    updateTransactionSearchOptions(accounts, categories, labels);

    const applyFilters = () => {
        const filters = getTransactionSearchFilters();
        const filteredTransactions = filterTransactions(transactions, filters);
        onFiltersChange(filters, filteredTransactions);
        updateTransactionSearchResultCount(
            filteredTransactions.length,
            transactions.length
        );
    };

    searchToggle.addEventListener("click", toggleTransactionSearchPanel);
    searchForm.addEventListener("submit", event => {
        event.preventDefault();
        applyFilters();
    });
    searchForm.addEventListener("input", applyFilters);
    searchForm.addEventListener("change", applyFilters);
    clearFiltersButton.addEventListener("click", () => {
        clearTransactionSearchFilters();
        applyFilters();
    });

    applyFilters();
}