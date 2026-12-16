
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

function ExpensePieChart({ transactions }) {

    const expenseData = transactions
        .filter((item) => item.type === "Expense")
        .reduce((result, item) => {
            const existing = result.find(
                (entry) => entry.name === item.category
            );

            if (existing) {
                existing.value += Number(item.amount);
            } else {
                result.push({
                    name: item.category,
                    value: Number(item.amount)
                });
            }

            return result;
        }, []);

    const COLORS = [
        "#2563eb",
        "#16a34a",
        "#f59e0b",
        "#dc2626",
        "#9333ea",
        "#0891b2",
        "#ea580c",
        "#64748b",
        "#db2777"
    ];

    return (
        <div className="chart-container">
            <h2>Expense Distribution by Category</h2>

            {expenseData.length === 0 ? (
                <p>No expense data available.</p>
            ) : (
                <ResponsiveContainer width="100%" height={350}>
                    <PieChart>
                        <Pie
                            data={expenseData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={110}
                            label
                        >
                            {expenseData.map((entry, index) => (
                                <Cell
                                    key={entry.name}
                                    fill={COLORS[index % COLORS.length]}
                                />
                            ))}
                        </Pie>

                        <Tooltip
                            formatter={(value) => `₹${value}`}
                        />

                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            )}
        </div>
    );
}

export default ExpensePieChart;
