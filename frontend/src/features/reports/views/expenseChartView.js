const CHART_COLORS = [
    "#19c98b",
    "#3b82f6",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#06b6d4",
    "#ec4899",
    "#84cc16",
    "#f97316",
    "#14b8a6"
];

function getItemColor(item, index) {
    return item.color || CHART_COLORS[index % CHART_COLORS.length];
}

function truncateLabel(label, maximumLength = 13) {
    return label.length <= maximumLength
        ? label
        : `${label.slice(0, maximumLength - 1)}…`;
}

export function drawDistributionChart(
    canvas,
    message,
    items,
    valueKey,
    chartTotal,
    ariaLabel,
    formatValue
) {
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);

    const visibleItems = items.filter(item => item[valueKey] > 0);
    canvas.hidden = visibleItems.length === 0 || chartTotal <= 0;
    message.textContent = visibleItems.length === 0 || chartTotal <= 0
        ? "No expenses for this period."
        : "";
    canvas.setAttribute(
        "aria-label",
        visibleItems.length === 0 || chartTotal <= 0
            ? "No expense data for the selected period"
            : ariaLabel
    );

    if (visibleItems.length === 0 || chartTotal <= 0) {
        return;
    }

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 112;
    const innerRadius = 68;
    let startAngle = -Math.PI / 2;

    visibleItems.forEach((item, index) => {
        const sliceAngle = (item[valueKey] / chartTotal) * Math.PI * 2;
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
        context.fillStyle = getItemColor(item, index);
        context.fill();
        startAngle += sliceAngle;
    });

    context.fillStyle = "#f1f5f9";
    context.font = "600 18px Inter, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(formatValue(chartTotal), centerX, centerY);
}

export function drawAccountComparisonChart(
    canvas,
    message,
    accounts,
    ariaLabel
) {
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);

    const visibleAccounts = accounts.filter(
        account => account.income > 0 || account.expenses > 0
    );
    canvas.hidden = visibleAccounts.length === 0;
    message.textContent = visibleAccounts.length === 0
        ? "No account activity for this period."
        : "";
    canvas.setAttribute(
        "aria-label",
        visibleAccounts.length === 0
            ? "No account activity for the selected period"
            : ariaLabel
    );

    if (visibleAccounts.length === 0) {
        return;
    }

    const chartWidth = canvas.width;
    const chartHeight = canvas.height;
    const margin = { top: 24, right: 18, bottom: 52, left: 54 };
    const plotWidth = chartWidth - margin.left - margin.right;
    const plotHeight = chartHeight - margin.top - margin.bottom;
    const maximumValue = Math.max(
        ...visibleAccounts.flatMap(account => [account.income, account.expenses])
    );
    const groupWidth = plotWidth / visibleAccounts.length;
    const barWidth = Math.min(24, groupWidth * 0.28);

    context.strokeStyle = "#2b3747";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(margin.left, margin.top + plotHeight);
    context.lineTo(margin.left + plotWidth, margin.top + plotHeight);
    context.stroke();

    visibleAccounts.forEach((account, index) => {
        const groupX = margin.left + index * groupWidth;
        const incomeHeight = (account.income / maximumValue) * plotHeight;
        const expenseHeight = (account.expenses / maximumValue) * plotHeight;

        context.fillStyle = "#19c98b";
        context.fillRect(
            groupX + groupWidth / 2 - barWidth - 2,
            margin.top + plotHeight - incomeHeight,
            barWidth,
            incomeHeight
        );
        context.fillStyle = "#ef4444";
        context.fillRect(
            groupX + groupWidth / 2 + 2,
            margin.top + plotHeight - expenseHeight,
            barWidth,
            expenseHeight
        );
        context.fillStyle = "#94a3b8";
        context.font = "11px Inter, sans-serif";
        context.textAlign = "center";
        context.textBaseline = "top";
        context.fillText(
            truncateLabel(account.name),
            groupX + groupWidth / 2,
            margin.top + plotHeight + 10
        );
    });

    context.fillStyle = "#94a3b8";
    context.font = "600 11px Inter, sans-serif";
    context.textAlign = "left";
    context.textBaseline = "top";
    context.fillText("Income", margin.left, 4);
    context.fillStyle = "#19c98b";
    context.fillRect(margin.left + 52, 5, 10, 10);
    context.fillStyle = "#94a3b8";
    context.fillText("Expenses", margin.left + 76, 4);
    context.fillStyle = "#ef4444";
    context.fillRect(margin.left + 146, 5, 10, 10);
}

export function drawHistoricalTrendChart(
    canvas,
    message,
    monthly,
    ariaLabel
) {
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);

    const visibleMonths = monthly.filter(item => item.transactionCount > 0);
    canvas.hidden = visibleMonths.length === 0;
    message.textContent = visibleMonths.length === 0
        ? "No historical transactions for this period."
        : "";
    canvas.setAttribute(
        "aria-label",
        visibleMonths.length === 0
            ? "No historical transaction data"
            : ariaLabel
    );

    if (visibleMonths.length === 0) {
        return;
    }

    const chartWidth = canvas.width;
    const chartHeight = canvas.height;
    const margin = { top: 34, right: 18, bottom: 48, left: 62 };
    const plotWidth = chartWidth - margin.left - margin.right;
    const plotHeight = chartHeight - margin.top - margin.bottom;
    const maximumValue = Math.max(
        ...monthly.flatMap(item => [item.income, item.expenses]),
        1
    );
    const xStep = monthly.length === 1
        ? 0
        : plotWidth / (monthly.length - 1);

    context.strokeStyle = "#2b3747";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(margin.left, margin.top + plotHeight);
    context.lineTo(margin.left + plotWidth, margin.top + plotHeight);
    context.stroke();

    const drawSeries = (key, color) => {
        context.strokeStyle = color;
        context.fillStyle = color;
        context.lineWidth = 2;
        context.beginPath();
        monthly.forEach((item, index) => {
            const x = margin.left + index * xStep;
            const y = margin.top + plotHeight
                - (item[key] / maximumValue) * plotHeight;
            if (index === 0) {
                context.moveTo(x, y);
            } else {
                context.lineTo(x, y);
            }
        });
        context.stroke();

        monthly.forEach((item, index) => {
            const x = margin.left + index * xStep;
            const y = margin.top + plotHeight
                - (item[key] / maximumValue) * plotHeight;
            context.beginPath();
            context.arc(x, y, 3, 0, Math.PI * 2);
            context.fill();
        });
    };

    drawSeries("income", "#19c98b");
    drawSeries("expenses", "#ef4444");

    context.fillStyle = "#94a3b8";
    context.font = "11px Inter, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "top";
    monthly.forEach((item, index) => {
        const [year, month] = item.month.split("-");
        context.fillText(
            `${month}/${year.slice(2)}`,
            margin.left + index * xStep,
            margin.top + plotHeight + 12
        );
    });

    context.textAlign = "left";
    context.textBaseline = "top";
    context.fillText("Income", margin.left, 7);
    context.fillStyle = "#19c98b";
    context.fillRect(margin.left + 52, 8, 10, 10);
    context.fillStyle = "#94a3b8";
    context.fillText("Expenses", margin.left + 76, 7);
    context.fillStyle = "#ef4444";
    context.fillRect(margin.left + 146, 8, 10, 10);
}
