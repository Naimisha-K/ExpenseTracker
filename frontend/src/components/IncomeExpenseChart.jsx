
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

function IncomeExpenseChart({ transactions }) {

    const totalIncome = transactions
        .filter((item) => item.type === "Income")
        .reduce((total, item) => total + Number(item.amount), 0);

    const totalExpenses = transactions
        .filter((item) => item.type === "Expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    const chartData = [
        {
            name: "Financial Summary",
            Income: totalIncome,
            Expenses: totalExpenses
        }
    ];

    return (
        <div className="chart-container">

            <h2>Income vs Expenses</h2>

            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={chartData}>

                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="name" />

                    <YAxis />

                    <Tooltip
                        formatter={(value) => `₹${value}`}
                    />

                    <Legend />

                    <Bar
                        dataKey="Income"
                        fill="#16a34a"
                    />

                    <Bar
                        dataKey="Expenses"
                        fill="#dc2626"
                    />

                </BarChart>
            </ResponsiveContainer>

        </div>
    );
}

export default IncomeExpenseChart;
