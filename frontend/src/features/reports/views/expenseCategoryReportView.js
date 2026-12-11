import {
    normalizeMonth,
    shiftMonth
} from "../../transactions/models/monthlyOverviewModel.js";
import { normalizeTransactionDate } from "../../transactions/models/transactionModel.js";
import {
    drawAccountComparisonChart,
    drawDistributionChart
} from "./expenseChartView.js";

const monthInput = document.getElementById("expense-report-month");
const previousMonthButton = document.getElementById("previous-expense-report-month");
const nextMonthButton = document.getElementById("next-expense-report-month");
const periodModeSelect = document.getElementById("expense-report-period-mode");
const monthControls = document.getElementById("expense-report-month-controls");
const customControls = document.getElementById("expense-report-custom-controls");
const startDateInput = document.getElementById("expense-report-start-date");
const endDateInput = document.getElementById("expense-report-end-date");
const applyRangeButton = document.getElementById("apply-expense-report-range");
const periodError = document.getElementById("expense-report-period-error");
const periodLabel = document.getElementById("expense-report-period");
const income = document.getElementById("expense-report-income");
const totalExpenses = document.getElementById("expense-report-total");
const balance = document.getElementById("expense-report-balance");
const transactionCount = document.getElementById("expense-report-transaction-count");
const incomeTransactionCount = document.getElementById("expense-report-income-count");
const expenseTransactionCount = document.getElementById("expense-report-expense-count");
const averageExpense = document.getElementById("expense-report-average-expense");
const highestExpense = document.getElementById("expense-report-highest-expense");
const highestExpenseCategory = document.getElementById("expense-report-highest-category");
const lowestExpenseCategory = document.getElementById("expense-report-lowest-category");
const uncategorizedExpenses = document.getElementById("expense-report-uncategorized");
const categoryTableBody = document.getElementById("expense-category-table-body");
const chart = document.getElementById("expense-category-chart");
const chartMessage = document.getElementById("expense-category-chart-message");
const accountTableBody = document.getElementById("expense-account-table-body");
const accountChart = document.getElementById("expense-account-chart");
const accountChartMessage = document.getElementById("expense-account-chart-message");
const accountComparisonChart = document.getElementById(
    "expense-account-comparison-chart"
);
const accountComparisonChartMessage = document.getElementById(
    "expense-account-comparison-chart-message"
);
const labelTableBody = document.getElementById("expense-label-table-body");
const labelChart = document.getElementById("expense-label-chart");
const labelChartMessage = document.getElementById("expense-label-chart-message");
const paymentMethodTableBody = document.getElementById(
    "expense-payment-method-table-body"
);
const paymentMethodChart = document.getElementById("expense-payment-method-chart");
const paymentMethodChartMessage = document.getElementById(
    "expense-payment-method-chart-message"
);
const highestExpenseAccount = document.getElementById(
    "expense-report-highest-account"
);
const mostFrequentPaymentMethod = document.getElementById(
    "expense-report-most-used-payment"
);
const mostFrequentLabel = document.getElementById(
    "expense-report-most-used-label"
);
const highestTransactionVolumeAccount = document.getElementById(
    "expense-report-highest-volume-account"
);
const averageSpendingPerAccount = document.getElementById(
    "expense-report-average-account-spending"
);

function formatMonth(month) {
    const date = new Date(`${month}-01T00:00:00Z`);
    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    }).format(date);
}

function formatCurrency(value) {
    return `R$ ${value.toFixed(2)}`;
}

function formatPercentage(value) {
    return `${value.toFixed(1)}%`;
}

function formatDateRange(period) {
    if (!period) {
        return "Select a valid period";
    }

    const dateFormatter = new Intl.DateTimeFormat("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
    const start = new Date(`${period.startDate}T00:00:00Z`);
    const end = new Date(`${period.endDate}T00:00:00Z`);
    return period.startDate === period.endDate
        ? dateFormatter.format(start)
        : `${dateFormatter.format(start)} - ${dateFormatter.format(end)}`;
}

function getMonthRange(month) {
    const [year, monthNumber] = month.split("-").map(Number);
    const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    return {
        startDate: `${month}-01`,
        endDate: `${month}-${String(lastDay).padStart(2, "0")}`
    };
}

export function initializeExpenseCategoryReport(initialMonth, onMonthChange) {
    let selectedMonth = normalizeMonth(initialMonth);

    const selectMonth = month => {
        const normalizedMonth = normalizeMonth(month);
        if (!normalizedMonth) {
            monthInput.value = selectedMonth;
            return;
        }

        selectedMonth = normalizedMonth;
        monthInput.value = selectedMonth;
        onMonthChange(selectedMonth);
    };

    const selectMode = mode => {
        const isMonthMode = mode === "month";
        monthControls.classList.toggle("hidden", !isMonthMode);
        customControls.classList.toggle("hidden", isMonthMode);
        periodError.textContent = "";

        if (isMonthMode) {
            selectMonth(selectedMonth);
            return;
        }

        const customPeriod = getMonthRange(selectedMonth);
        startDateInput.value = customPeriod.startDate;
        endDateInput.value = customPeriod.endDate;
        onMonthChange(customPeriod);
    };

    const applyCustomRange = () => {
        const startDate = normalizeTransactionDate(startDateInput.value);
        const endDate = normalizeTransactionDate(endDateInput.value);
        if (!startDate || !endDate || startDate > endDate) {
            periodError.textContent = "Choose a valid start and end date.";
            return;
        }

        periodError.textContent = "";
        onMonthChange({ startDate, endDate });
    };

    monthInput.value = selectedMonth;
    startDateInput.value = getMonthRange(selectedMonth).startDate;
    endDateInput.value = getMonthRange(selectedMonth).endDate;
    monthInput.addEventListener("change", () => {
        selectMonth(monthInput.value);
    });
    previousMonthButton.addEventListener("click", () => {
        selectMonth(shiftMonth(selectedMonth, -1));
    });
    nextMonthButton.addEventListener("click", () => {
        selectMonth(shiftMonth(selectedMonth, 1));
    });
    periodModeSelect.addEventListener("change", () => {
        selectMode(periodModeSelect.value);
    });
    applyRangeButton.addEventListener("click", applyCustomRange);

    onMonthChange(selectedMonth);
}

function formatCategoryHighlight(category) {
    if (!category) {
        return "No expenses";
    }

    return `${category.name} - ${formatCurrency(category.amount)}`;
}

function formatTransactionCount(count) {
    return `${count} transaction${count === 1 ? "" : "s"}`;
}

function formatNamedInsight(item, valueFormatter) {
    if (!item) {
        return "No data";
    }

    return `${item.name} - ${valueFormatter(item)}`;
}

function appendTableRow(tableBody, values, options = {}) {
    const row = document.createElement("tr");
    values.forEach((value, index) => {
        const cell = document.createElement("td");
        if (index === 0 && options.color) {
            const swatch = document.createElement("span");
            swatch.className = "expense-category-swatch";
            swatch.style.backgroundColor = options.color;
            swatch.setAttribute("aria-hidden", "true");
            cell.append(swatch, value);
        } else {
            cell.textContent = value;
        }
        row.appendChild(cell);
    });
    tableBody.appendChild(row);
}

function renderNamedTable(tableBody, items, columns, emptyMessage) {
    tableBody.replaceChildren();

    if (items.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = columns;
        cell.className = "expense-category-empty";
        cell.textContent = emptyMessage;
        row.appendChild(cell);
        tableBody.appendChild(row);
    }
}

export function displayExpenseCategoryReport(report, period) {
    const periodLabelValue = typeof period === "string"
        ? formatMonth(period)
        : formatDateRange(period);

    periodLabel.textContent = periodLabelValue;
    income.textContent = formatCurrency(report.income);
    totalExpenses.textContent = formatCurrency(report.totalExpenses);
    balance.textContent = formatCurrency(report.balance);
    transactionCount.textContent = report.transactionCount;
    incomeTransactionCount.textContent = report.incomeTransactionCount;
    expenseTransactionCount.textContent = report.expenseTransactionCount;
    averageExpense.textContent = formatCurrency(report.averageExpense);
    highestExpense.textContent = formatCurrency(report.highestExpense);
    highestExpenseCategory.textContent = formatCategoryHighlight(
        report.highestExpenseCategory
    );
    lowestExpenseCategory.textContent = formatCategoryHighlight(
        report.lowestExpenseCategory
    );
    uncategorizedExpenses.textContent = formatCurrency(
        report.uncategorizedExpenses
    );
    highestExpenseAccount.textContent = formatNamedInsight(
        report.insights.highestExpenseAccount,
        account => formatCurrency(account.expenses)
    );
    mostFrequentPaymentMethod.textContent = formatNamedInsight(
        report.insights.mostFrequentPaymentMethod,
        paymentMethod => formatTransactionCount(
            paymentMethod.transactionCount
        )
    );
    mostFrequentLabel.textContent = formatNamedInsight(
        report.insights.mostFrequentLabel,
        label => formatTransactionCount(label.transactionCount)
    );
    highestTransactionVolumeAccount.textContent = formatNamedInsight(
        report.insights.highestTransactionVolumeAccount,
        account => formatTransactionCount(account.transactionCount)
    );
    averageSpendingPerAccount.textContent =
        report.insights.averageSpendingPerAccount === null
            ? "No data"
            : formatCurrency(report.insights.averageSpendingPerAccount);

    categoryTableBody.replaceChildren();

    const categoriesWithExpenses = report.categories.filter(
        category => category.amount > 0
    );
    if (categoriesWithExpenses.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 4;
        cell.className = "expense-category-empty";
        cell.textContent = "No expense categories for this period.";
        row.appendChild(cell);
        categoryTableBody.appendChild(row);
    }

    categoriesWithExpenses.forEach(category => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        const swatch = document.createElement("span");
        swatch.className = "expense-category-swatch";
        swatch.style.backgroundColor = category.color;
        swatch.setAttribute("aria-hidden", "true");
        nameCell.append(swatch, category.name);

        const amountCell = document.createElement("td");
        amountCell.textContent = formatCurrency(category.amount);

        const percentageCell = document.createElement("td");
        percentageCell.textContent = formatPercentage(category.percentage);

        const transactionCountCell = document.createElement("td");
        transactionCountCell.textContent = category.transactionCount;

        row.append(
            nameCell,
            amountCell,
            percentageCell,
            transactionCountCell
        );
        categoryTableBody.appendChild(row);
    });

    drawDistributionChart(
        chart,
        chartMessage,
        report.categories,
        "amount",
        report.totalExpenses,
        `Expense distribution by category for ${periodLabelValue}`,
        formatCurrency
    );

    accountTableBody.replaceChildren();
    renderNamedTable(
        accountTableBody,
        report.accounts,
        6,
        "No accounts for this period."
    );
    report.accounts.forEach(account => {
        appendTableRow(
            accountTableBody,
            [
                account.name,
                formatCurrency(account.income),
                formatCurrency(account.expenses),
                formatCurrency(account.balance),
                account.transactionCount,
                formatPercentage(account.expensePercentage)
            ],
            { color: account.color }
        );
    });
    drawDistributionChart(
        accountChart,
        accountChartMessage,
        report.accounts,
        "expenses",
        report.totalExpenses,
        `Expense distribution by account for ${periodLabelValue}`,
        formatCurrency
    );
    drawAccountComparisonChart(
        accountComparisonChart,
        accountComparisonChartMessage,
        report.accounts,
        `Income and expenses by account for ${periodLabelValue}`
    );

    labelTableBody.replaceChildren();
    renderNamedTable(
        labelTableBody,
        report.labels,
        5,
        "No labels for this period."
    );
    report.labels.forEach(label => {
        appendTableRow(
            labelTableBody,
            [
                label.name,
                formatCurrency(label.expenses),
                label.transactionCount,
                formatCurrency(label.averageExpense),
                formatPercentage(label.expensePercentage)
            ],
            { color: label.color }
        );
    });
    const labelAssociationTotal = report.labels.reduce(
        (total, label) => total + label.expenses,
        0
    );
    drawDistributionChart(
        labelChart,
        labelChartMessage,
        report.labels,
        "expenses",
        labelAssociationTotal,
        `Expense associations by label for ${periodLabelValue}`,
        formatCurrency
    );

    paymentMethodTableBody.replaceChildren();
    renderNamedTable(
        paymentMethodTableBody,
        report.paymentMethods,
        5,
        "No payment methods for this period."
    );
    report.paymentMethods.forEach(paymentMethod => {
        appendTableRow(paymentMethodTableBody, [
            paymentMethod.name,
            formatCurrency(paymentMethod.expenses),
            formatCurrency(paymentMethod.income),
            paymentMethod.transactionCount,
            formatCurrency(paymentMethod.averageTransactionValue)
        ]);
    });
    drawDistributionChart(
        paymentMethodChart,
        paymentMethodChartMessage,
        report.paymentMethods,
        "expenses",
        report.totalExpenses,
        `Expense distribution by payment method for ${periodLabelValue}`,
        formatCurrency
    );
}
