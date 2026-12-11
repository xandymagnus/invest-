import {
    normalizeMonth,
    shiftMonth
} from "../models/monthlyOverviewModel.js";

const monthInput = document.getElementById("monthly-overview-month");
const previousMonthButton = document.getElementById("previous-month");
const nextMonthButton = document.getElementById("next-month");
const periodLabel = document.getElementById("monthly-overview-period");
const incomeValue = document.getElementById("monthly-income");
const expenseValue = document.getElementById("monthly-expenses");
const balanceValue = document.getElementById("monthly-balance");
const transactionCount = document.getElementById("monthly-transaction-count");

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

export function initializeMonthlyOverview(initialMonth, onMonthChange) {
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

export function displayMonthlyOverview(overview, month) {
    periodLabel.textContent = formatMonth(month);
    incomeValue.textContent = formatCurrency(overview.income);
    expenseValue.textContent = formatCurrency(overview.expenses);
    balanceValue.textContent = formatCurrency(overview.balance);
    transactionCount.textContent = String(overview.transactionCount);
}
