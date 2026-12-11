import { calculateExpensesByCategory } from "../models/expenseCategoryReportModel.js";
import {
    displayExpenseCategoryReport,
    initializeExpenseCategoryReport
} from "../views/expenseCategoryReportView.js";
import { getCurrentMonth } from "../../transactions/models/monthlyOverviewModel.js";
import {
    loadCategories,
    loadTransactions
} from "../../../services/storageService.js";

export function initializeReportController() {
    const transactions = loadTransactions();
    const categories = loadCategories();

    initializeExpenseCategoryReport(getCurrentMonth(), period => {
        displayExpenseCategoryReport(
            calculateExpensesByCategory(transactions, categories, period),
            period
        );
    });
}

initializeReportController();