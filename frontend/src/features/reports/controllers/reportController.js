import { calculateExpenseReport } from "../models/expenseCategoryReportModel.js";
import { calculateHistoricalReport } from "../models/historicalReportModel.js";
import {
    displayExpenseCategoryReport,
    initializeExpenseCategoryReport
} from "../views/expenseCategoryReportView.js";
import { getCurrentMonth } from "../../transactions/models/monthlyOverviewModel.js";
import {
    loadAccounts,
    loadCategories,
    loadLabels,
    loadTransactions
} from "../../../services/storageService.js";

export function initializeReportController() {
    const transactions = loadTransactions();
    const categories = loadCategories();
    const accounts = loadAccounts();
    const labels = loadLabels();

    initializeExpenseCategoryReport(getCurrentMonth(), (period, comparisonPeriod) => {
        displayExpenseCategoryReport(
            calculateExpenseReport(
                transactions,
                categories,
                accounts,
                labels,
                period
            ),
            period,
            calculateHistoricalReport(
                transactions,
                categories,
                period,
                comparisonPeriod
            )
        );
    });
}

initializeReportController();