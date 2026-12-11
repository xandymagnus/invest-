import {
    normalizeMonth,
    shiftMonth
} from "../../transactions/models/monthlyOverviewModel.js";
import { normalizeTransactionDate } from "../../transactions/models/transactionModel.js";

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

function drawChart(categories, totalExpensesValue, periodLabelValue) {
    const context = chart.getContext("2d");
    context.clearRect(0, 0, chart.width, chart.height);

    const visibleCategories = categories.filter(category => category.amount > 0);
    chart.hidden = visibleCategories.length === 0;
    chartMessage.textContent = visibleCategories.length === 0
        ? "No expenses for this period."
        : "";
    chart.setAttribute(
        "aria-label",
        visibleCategories.length === 0
            ? "No expense data for the selected period"
            : `Expense distribution for ${periodLabelValue}`
    );

    if (visibleCategories.length === 0) {
        return;
    }

    const centerX = chart.width / 2;
    const centerY = chart.height / 2;
    const radius = 112;
    const innerRadius = 68;
    let startAngle = -Math.PI / 2;

    visibleCategories.forEach(category => {
        const sliceAngle = (category.amount / totalExpensesValue) * Math.PI * 2;
        context.beginPath();
        context.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        context.arc(
            centerX,
            centerY,
            innerRadius,
            startAngle + sliceAngle,
            startAngle,
            true
        );
        context.closePath();
        context.fillStyle = category.color;
        context.fill();
        startAngle += sliceAngle;
    });

    context.fillStyle = "#f1f5f9";
    context.font = "600 18px Inter, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(formatCurrency(totalExpensesValue), centerX, centerY);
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

    drawChart(report.categories, report.totalExpenses, periodLabelValue);
}
