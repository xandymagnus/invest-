import {
    normalizeMonth,
    shiftMonth
} from "../../transactions/models/monthlyOverviewModel.js";
import { normalizeTransactionDate } from "../../transactions/models/transactionModel.js";
import {
    drawAccountComparisonChart,
    drawDistributionChart,
    drawHistoricalTrendChart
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
const comparisonModeSelect = document.getElementById(
    "expense-comparison-mode"
);
const comparisonCustomControls = document.getElementById(
    "expense-comparison-custom-controls"
);
const comparisonStartDateInput = document.getElementById(
    "expense-comparison-start-date"
);
const comparisonEndDateInput = document.getElementById(
    "expense-comparison-end-date"
);
const applyComparisonRangeButton = document.getElementById(
    "apply-expense-comparison-range"
);
const comparisonError = document.getElementById(
    "expense-comparison-period-error"
);
const comparisonPeriodLabel = document.getElementById(
    "expense-comparison-period"
);
const expenseDifference = document.getElementById(
    "expense-comparison-expense-difference"
);
const expensePercentageChange = document.getElementById(
    "expense-comparison-expense-percentage"
);
const incomeDifference = document.getElementById(
    "expense-comparison-income-difference"
);
const incomePercentageChange = document.getElementById(
    "expense-comparison-income-percentage"
);
const balanceDifference = document.getElementById(
    "expense-comparison-balance-difference"
);
const historicalChart = document.getElementById("expense-historical-chart");
const historicalChartMessage = document.getElementById(
    "expense-historical-chart-message"
);
const monthlyTrendTableBody = document.getElementById(
    "expense-monthly-trend-table-body"
);
const categoryTrendTableBody = document.getElementById(
    "expense-category-trend-table-body"
);
const largestIncrease = document.getElementById(
    "expense-largest-category-increase"
);
const largestReduction = document.getElementById(
    "expense-largest-category-reduction"
);
const highestSpendingMonth = document.getElementById(
    "expense-highest-spending-month"
);
const lowestSpendingMonth = document.getElementById(
    "expense-lowest-spending-month"
);
const averageMonthlyExpenses = document.getElementById(
    "expense-average-monthly-expenses"
);
const averageMonthlyIncome = document.getElementById(
    "expense-average-monthly-income"
);
const highestTransactionMonth = document.getElementById(
    "expense-highest-transaction-month"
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

function formatOptionalPercentage(value) {
    return value === null ? "Unavailable" : `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;
}

function formatDifference(value) {
    if (value === 0) {
        return "No change";
    }

    const direction = value > 0 ? "Increase" : "Decrease";
    return `${direction} of ${formatCurrency(Math.abs(value))}`;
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

function formatPeriod(period) {
    return typeof period === "string"
        ? formatMonth(period)
        : formatDateRange(period);
}

function formatMonthInsight(month) {
    if (!month) {
        return "Not enough history";
    }

    return `${formatMonth(month.month)} - ${formatCurrency(month.expenses)}`;
}

function formatTransactionMonthInsight(month) {
    if (!month) {
        return "Not enough history";
    }

    return `${formatMonth(month.month)} - ${formatTransactionCount(
        month.transactionCount
    )}`;
}

function getMonthRange(month) {
    const [year, monthNumber] = month.split("-").map(Number);
    const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    return {
        startDate: `${month}-01`,
        endDate: `${month}-${String(lastDay).padStart(2, "0")}`
    };
}

function shiftDateByDays(date, offset) {
    const normalizedDate = normalizeTransactionDate(date);
    if (!normalizedDate) {
        return null;
    }

    const [year, month, day] = normalizedDate.split("-").map(Number);
    const shiftedDate = new Date(Date.UTC(year, month - 1, day + offset));
    return `${shiftedDate.getUTCFullYear()}-${String(
        shiftedDate.getUTCMonth() + 1
    ).padStart(2, "0")}-${String(
        shiftedDate.getUTCDate()
    ).padStart(2, "0")}`;
}

function shiftPeriodByYears(period, offset) {
    const shiftDate = date => {
        const [year, month, day] = date.split("-").map(Number);
        const shiftedDate = new Date(0);
        shiftedDate.setUTCHours(0, 0, 0, 0);
        shiftedDate.setUTCFullYear(year + offset, month - 1, 1);
        const lastDay = new Date(
            Date.UTC(
                shiftedDate.getUTCFullYear(),
                shiftedDate.getUTCMonth() + 1,
                0
            )
        ).getUTCDate();
        return `${shiftedDate.getUTCFullYear()}-${String(
            shiftedDate.getUTCMonth() + 1
        ).padStart(2, "0")}-${String(Math.min(day, lastDay)).padStart(2, "0")}`;
    };

    return {
        startDate: shiftDate(period.startDate),
        endDate: shiftDate(period.endDate)
    };
}

function normalizePeriod(period) {
    if (typeof period === "string") {
        const month = normalizeMonth(period);
        return month ? getMonthRange(month) : null;
    }

    if (!period || typeof period !== "object") {
        return null;
    }

    const startDate = normalizeTransactionDate(period.startDate);
    const endDate = normalizeTransactionDate(period.endDate);
    return startDate && endDate && startDate <= endDate
        ? { startDate, endDate }
        : null;
}

function getPreviousPeriod(period) {
    const normalizedPeriod = normalizePeriod(period);
    if (!normalizedPeriod) {
        return null;
    }

    if (typeof period === "string") {
        const previousMonth = shiftMonth(period, -1);
        return previousMonth ? getMonthRange(previousMonth) : null;
    }

    const start = new Date(`${normalizedPeriod.startDate}T00:00:00Z`);
    const end = new Date(`${normalizedPeriod.endDate}T00:00:00Z`);
    const durationDays = Math.round((end - start) / 86400000);
    const previousEnd = shiftDateByDays(normalizedPeriod.startDate, -1);
    const previousStart = shiftDateByDays(previousEnd, -durationDays);
    return {
        startDate: previousStart,
        endDate: previousEnd
    };
}

function getComparisonPeriod(period, mode, customPeriod) {
    if (mode === "custom") {
        return normalizePeriod(customPeriod);
    }

    if (mode === "year") {
        const normalizedPeriod = normalizePeriod(period);
        return normalizedPeriod
            ? shiftPeriodByYears(normalizedPeriod, -1)
            : null;
    }

    return getPreviousPeriod(period);
}

export function initializeExpenseCategoryReport(initialMonth, onMonthChange) {
    let selectedMonth = normalizeMonth(initialMonth);
    let selectedPeriod = selectedMonth;
    let comparisonMode = "previous";
    let customComparisonPeriod = getPreviousPeriod(selectedMonth);

    const emitPeriodChange = () => {
        onMonthChange(
            selectedPeriod,
            getComparisonPeriod(
                selectedPeriod,
                comparisonMode,
                customComparisonPeriod
            )
        );
    };

    const selectMonth = month => {
        const normalizedMonth = normalizeMonth(month);
        if (!normalizedMonth) {
            monthInput.value = selectedMonth;
            return;
        }

        selectedMonth = normalizedMonth;
        selectedPeriod = normalizedMonth;
        monthInput.value = selectedMonth;
        emitPeriodChange();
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
        selectedPeriod = customPeriod;
        emitPeriodChange();
    };

    const applyCustomRange = () => {
        const startDate = normalizeTransactionDate(startDateInput.value);
        const endDate = normalizeTransactionDate(endDateInput.value);
        if (!startDate || !endDate || startDate > endDate) {
            periodError.textContent = "Choose a valid start and end date.";
            return;
        }

        periodError.textContent = "";
        selectedPeriod = { startDate, endDate };
        emitPeriodChange();
    };

    const selectComparisonMode = mode => {
        comparisonMode = mode;
        comparisonCustomControls.classList.toggle(
            "hidden",
            mode !== "custom"
        );
        comparisonError.textContent = "";

        if (mode === "custom") {
            const period = normalizePeriod(customComparisonPeriod);
            comparisonStartDateInput.value = period.startDate;
            comparisonEndDateInput.value = period.endDate;
        }

        emitPeriodChange();
    };

    const applyComparisonRange = () => {
        const startDate = normalizeTransactionDate(
            comparisonStartDateInput.value
        );
        const endDate = normalizeTransactionDate(
            comparisonEndDateInput.value
        );
        if (!startDate || !endDate || startDate > endDate) {
            comparisonError.textContent =
                "Choose a valid comparison start and end date.";
            return;
        }

        customComparisonPeriod = { startDate, endDate };
        comparisonError.textContent = "";
        emitPeriodChange();
    };

    monthInput.value = selectedMonth;
    startDateInput.value = getMonthRange(selectedMonth).startDate;
    endDateInput.value = getMonthRange(selectedMonth).endDate;
    comparisonStartDateInput.value = customComparisonPeriod.startDate;
    comparisonEndDateInput.value = customComparisonPeriod.endDate;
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
    comparisonModeSelect.addEventListener("change", () => {
        selectComparisonMode(comparisonModeSelect.value);
    });
    applyComparisonRangeButton.addEventListener(
        "click",
        applyComparisonRange
    );

    emitPeriodChange();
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

export function displayExpenseCategoryReport(
    report,
    period,
    historicalReport
) {
    const periodLabelValue = formatPeriod(period);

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

    const comparison = historicalReport.comparison;
    comparisonPeriodLabel.textContent = comparison
        ? `${formatPeriod(period)} vs ${formatPeriod(comparison.period)}`
        : "No comparison period";
    expenseDifference.textContent = comparison
        ? formatDifference(comparison.expenseDifference)
        : "Unavailable";
    expensePercentageChange.textContent = comparison
        ? formatOptionalPercentage(comparison.expensePercentageChange)
        : "Unavailable";
    incomeDifference.textContent = comparison
        ? formatDifference(comparison.incomeDifference)
        : "Unavailable";
    incomePercentageChange.textContent = comparison
        ? formatOptionalPercentage(comparison.incomePercentageChange)
        : "Unavailable";
    balanceDifference.textContent = comparison
        ? formatDifference(comparison.balanceDifference)
        : "Unavailable";

    drawHistoricalTrendChart(
        historicalChart,
        historicalChartMessage,
        historicalReport.monthly,
        `Monthly income and expenses for ${formatPeriod(period)} and preceding history`
    );

    monthlyTrendTableBody.replaceChildren();
    historicalReport.monthly.forEach(item => {
        appendTableRow(monthlyTrendTableBody, [
            formatMonth(item.month),
            formatCurrency(item.income),
            formatCurrency(item.expenses),
            formatCurrency(item.balance),
            item.transactionCount
        ]);
    });

    const visibleCategoryTrends = historicalReport.categoryTrends
        .filter(category =>
            category.expenses > 0 || category.previousExpenses > 0
        )
        .sort((first, second) => second.change - first.change);
    categoryTrendTableBody.replaceChildren();
    if (visibleCategoryTrends.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "expense-category-empty";
        cell.textContent = "No category spending for these periods.";
        row.appendChild(cell);
        categoryTrendTableBody.appendChild(row);
    }
    visibleCategoryTrends.forEach(category => {
        appendTableRow(
            categoryTrendTableBody,
            [
                category.name,
                formatCurrency(category.expenses),
                formatCurrency(category.previousExpenses),
                formatDifference(category.change),
                formatCurrency(category.averageMonthlyExpenses)
            ],
            { color: category.color }
        );
    });

    largestIncrease.textContent = historicalReport.largestIncreases.length === 0
        ? "No increases"
        : `${historicalReport.largestIncreases[0].name} - ${formatDifference(
            historicalReport.largestIncreases[0].change
        )}`;
    largestReduction.textContent =
        historicalReport.largestReductions.length === 0
            ? "No reductions"
            : `${historicalReport.largestReductions[0].name} - ${formatDifference(
                historicalReport.largestReductions[0].change
            )}`;
    highestSpendingMonth.textContent = formatMonthInsight(
        historicalReport.insights.highestSpendingMonth
    );
    lowestSpendingMonth.textContent = formatMonthInsight(
        historicalReport.insights.lowestSpendingMonth
    );
    averageMonthlyExpenses.textContent =
        historicalReport.insights.averageMonthlyExpenses === null
            ? "Not enough history"
            : formatCurrency(
                historicalReport.insights.averageMonthlyExpenses
            );
    averageMonthlyIncome.textContent =
        historicalReport.insights.averageMonthlyIncome === null
            ? "Not enough history"
            : formatCurrency(historicalReport.insights.averageMonthlyIncome);
    highestTransactionMonth.textContent = formatTransactionMonthInsight(
        historicalReport.insights.highestTransactionMonth
    );
}
