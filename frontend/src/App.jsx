import "./App.css";
import { useState, useEffect } from "react";
import API from "./services/api";
import TransactionForm from "./components/TransactionForm";
import ExpensePieChart from "./components/ExpensePieChart";
import IncomeExpenseChart from "./components/IncomeExpenseChart";

function App() {

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const totalIncome = transactions
    .filter((item) => item.type === "Income")
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpenses = transactions
    .filter((item) => item.type === "Expense")
    .reduce((total, item) => total + Number(item.amount), 0);

  const balance = totalIncome - totalExpenses;

  const totalTransactions = transactions.length;

  const fetchTransactions = async () => {
    try {
      const response = await API.get("/transactions");

      setTransactions(response.data.transactions);
      setError("");

    } catch (error) {
      setError("Unable to fetch transactions");
      console.error(error);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const deleteTransaction = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await API.delete(`/transactions/${id}`);

      alert("Transaction deleted successfully!");

      fetchTransactions();

    } catch (error) {
      alert("Failed to delete transaction");
      console.error(error);
    }
  };


  const editTransaction = (transaction) => {
    setEditingId(transaction._id);

    setTransactions((previousTransactions) =>
      previousTransactions.map((item) =>
        item._id === transaction._id
          ? { ...item, isEditing: true }
          : { ...item, isEditing: false }
      )
    );
  };


const exportToCSV = () => {
  const headers = [
    "Date",
    "Title",
    "Category",
    "Type",
    "Amount",
    "Description"
  ];

  const rows = transactions.map((item) => [
    new Date(item.date).toLocaleDateString("en-IN"),
    item.title,
    item.category,
    item.type,
    item.amount,
    item.description || ""
  ]);

  const csvContent = [
    headers,
    ...rows
  ].map((row) =>
    row.map((value) =>
      `"${String(value).replace(/"/g, '""')}"`
    ).join(",")
  ).join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "expense_transactions.csv";
  link.click();

  URL.revokeObjectURL(url);
};

  const updateTransaction = async (transaction) => {
    try {
      const {
        title,
        amount,
        category,
        type,
        date,
        description
      } = transaction;

      await API.put(`/transactions/${editingId}`, {
        title,
        amount: Number(amount),
        category,
        type,
        date,
        description
      });

      alert("Transaction updated successfully!");

      setEditingId(null);

      fetchTransactions();

    } catch (error) {
      alert("Failed to update transaction");
      console.error(error);
    }
  };


  const handleEditChange = (id, field, value) => {
    setTransactions((previousTransactions) =>
      previousTransactions.map((item) =>
        item._id === id
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const filteredTransactions = transactions.filter((transaction) => {

    const matchesSearch =
      transaction.title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      transaction.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

const sortedTransactions = [...filteredTransactions].sort((a, b) => {
  switch (sortOrder) {
    case "newest":
      return new Date(b.date) - new Date(a.date);

    case "oldest":
      return new Date(a.date) - new Date(b.date);

    case "highest":
      return Number(b.amount) - Number(a.amount);

    case "lowest":
      return Number(a.amount) - Number(b.amount);

    default:
      return 0;
  }
});

const recentTransactions = [...transactions]
  .sort((a, b) => new Date(b.date) - new Date(a.date))
  .slice(0, 5);


  return (
    <div>
      <h1>Expense Tracker</h1>

      <div className="dashboard">

        <div className="card">
          <h3>Total Income</h3>
          <h2>₹{totalIncome.toFixed(2)}</h2>
        </div>

        <div className="card">
          <h3>Total Expenses</h3>
          <h2>₹{totalExpenses.toFixed(2)}</h2>
        </div>

        <div className="card">
          <h3>Current Balance</h3>
          <h2>₹{balance.toFixed(2)}</h2>
        </div>

        <div className="card">
          <h3>Total Transactions</h3>
          <h2>{totalTransactions}</h2>
        </div>

<div className="recent-transactions">
  <h2>Recent Transactions</h2>

  {recentTransactions.length === 0 ? (
    <p>No recent transactions available.</p>
  ) : (
    <ul>
      {recentTransactions.map((transaction) => (
        <li key={transaction._id}>
          <span>
            <strong>{transaction.title}</strong>
            {" - "}
            {transaction.category}
          </span>

          <span>
            {transaction.type === "Income" ? "+" : "-"}
            ₹{transaction.amount}
          </span>

          <span>
            {new Date(transaction.date).toLocaleDateString("en-IN")}
          </span>
        </li>
      ))}
    </ul>
  )}
</div>


      </div>
      <ExpensePieChart transactions={transactions} />
      <IncomeExpenseChart transactions={transactions} />

      <TransactionForm
        onTransactionAdded={fetchTransactions}
      />


      <h2>All Transactions</h2>

      <div className="filter-container">

        <input
          type="text"
          placeholder="Search transactions..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Food">Food</option>
          <option value="Travel">Travel</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
          <option value="Entertainment">Entertainment</option>
          <option value="Health">Health</option>
          <option value="Education">Education</option>
          <option value="Salary">Salary</option>
          <option value="Other">Other</option>
        </select>

<select
  value={sortOrder}
  onChange={(e) => setSortOrder(e.target.value)}
>
  <option value="newest">Newest First</option>
  <option value="oldest">Oldest First</option>
  <option value="highest">Highest Amount</option>
  <option value="lowest">Lowest Amount</option>
</select>


<button onClick={exportToCSV}>
  Export Transactions CSV
</button>


      </div>


      {loading ? (
        <p>Loading transactions...</p>
      ) : error ? (
        <p>{error}</p>
      ) : filteredTransactions.length === 0 ? (
        <p>No matching transactions found.</p>
      ) : 
<div className="table-container">
  <table className="transaction-table">
  <thead>
    <tr>
      <th>Date</th>
      <th>Title</th>
      <th>Category</th>
      <th>Type</th>
      <th>Amount</th>
      <th>Actions</th>
    </tr>
  </thead>

  <tbody>
    {sortedTransactions.map((transaction) => (
      transaction.isEditing ? (
        <tr key={transaction._id}>
          <td colSpan="6">
            <div className="edit-transaction">
              <h3>Edit Transaction</h3>

              <input
                type="text"
                value={transaction.title}
                onChange={(e) =>
                  handleEditChange(transaction._id, "title", e.target.value)
                }
              />

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={transaction.amount}
                onChange={(e) =>
                  handleEditChange(transaction._id, "amount", e.target.value)
                }
              />

              <input
                type="date"
                value={
                  transaction.date
                    ? new Date(transaction.date).toISOString().split("T")[0]
                    : ""
                }
                onChange={(e) =>
                  handleEditChange(transaction._id, "date", e.target.value)
                }
              />

              <select
                value={transaction.category}
                onChange={(e) =>
                  handleEditChange(transaction._id, "category", e.target.value)
                }
              >
                <option value="Food">Food</option>
                <option value="Travel">Travel</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Health">Health</option>
                <option value="Education">Education</option>
                <option value="Salary">Salary</option>
                <option value="Other">Other</option>
              </select>

              <select
                value={transaction.type}
                onChange={(e) =>
                  handleEditChange(transaction._id, "type", e.target.value)
                }
              >
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>

              <textarea
                value={transaction.description || ""}
                onChange={(e) =>
                  handleEditChange(
                    transaction._id,
                    "description",
                    e.target.value
                  )
                }
              />

              <button onClick={() => updateTransaction(transaction)}>
                Save Changes
              </button>

              <button
                onClick={() => {
                  setEditingId(null);
                  fetchTransactions();
                }}
              >
                Cancel
              </button>
            </div>
          </td>
        </tr>
      ) : (
        <tr key={transaction._id}>
          <td>
            {new Date(transaction.date).toLocaleDateString("en-IN")}
          </td>

          <td>{transaction.title}</td>

          <td>{transaction.category}</td>

          <td>{transaction.type}</td>

          <td>₹{transaction.amount}</td>

          <td>
            <button onClick={() => editTransaction(transaction)}>
              Edit
            </button>

            <button onClick={() => deleteTransaction(transaction._id)}>
              Delete
            </button>
          </td>
        </tr>
      )
    ))}
  </tbody>

</table>
  </div>
}</div>
);
}

export default App;
