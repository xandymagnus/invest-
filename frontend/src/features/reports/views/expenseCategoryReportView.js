import {
    normalizeMonth,
    shiftMonth
} from "../../transactions/models/monthlyOverviewModel.js";

const monthInput = document.getElementById("expense-report-month");
const previousMonthButton = document.getElementById("previous-expense-report-month");
const nextMonthButton = document.getElementById("next-expense-report-month");
const periodLabel = document.getElementById("expense-report-period");
const totalExpenses = document.getElementById("expense-report-total");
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

function drawChart(categories, totalExpensesValue) {
    const context = chart.getContext("2d");
    context.clearRect(0, 0, chart.width, chart.height);

    const visibleCategories = categories.filter(category => category.amount > 0);
    chartMessage.textContent = visibleCategories.length === 0
        ? "No expenses for this month."
        : "";
    chart.setAttribute(
        "aria-label",
        visibleCategories.length === 0
            ? "No expense data for the selected month"
            : `Expense distribution for ${formatMonth(monthInput.value)}`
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

    monthInput.value = selectedMonth;
    monthInput.addEventListener("change", () => {
        selectMonth(monthInput.value);
    });
    previousMonthButton.addEventListener("click", () => {
        selectMonth(shiftMonth(selectedMonth, -1));
    });
    nextMonthButton.addEventListener("click", () => {
        selectMonth(shiftMonth(selectedMonth, 1));
    });

    onMonthChange(selectedMonth);
}

export function displayExpenseCategoryReport(report, month) {
    periodLabel.textContent = formatMonth(month);
    totalExpenses.textContent = formatCurrency(report.totalExpenses);
    categoryTableBody.replaceChildren();

    report.categories.forEach(category => {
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

        row.append(nameCell, amountCell, percentageCell);
        categoryTableBody.appendChild(row);
    });

    drawChart(report.categories, report.totalExpenses);
}
