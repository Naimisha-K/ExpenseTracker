import "./App.css";
import { useState, useEffect } from "react";
import API from "./services/api";
import TransactionForm from "./components/TransactionForm";
import ExpensePieChart from "./components/ExpensePieChart";
import IncomeExpenseChart from "./components/IncomeExpenseChart";
import SummaryCards from "./components/SummaryCards";
import RecentTransactions from "./components/RecentTransactions";
import TransactionFilters from "./components/TransactionFilters";
import TransactionTable from "./components/TransactionTable";

function App() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingDraft, setEditingDraft] = useState(null);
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
    setEditingDraft({ ...transaction });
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

  const updateTransaction = async () => {
    try {
      const {
        title,
        amount,
        category,
        type,
        date,
        description
      } = editingDraft;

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
      setEditingDraft(null);
      fetchTransactions();
    } catch (error) {
      alert("Failed to update transaction");
      console.error(error);
    }
  };

  const handleEditChange = (field, value) => {
    setEditingDraft((draft) => ({
      ...draft,
      [field]: value
    }));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingDraft(null);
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
        <SummaryCards
          totalIncome={totalIncome}
          totalExpenses={totalExpenses}
          balance={balance}
          totalTransactions={totalTransactions}
        />
        <RecentTransactions transactions={recentTransactions} />
      </div>
      <ExpensePieChart transactions={transactions} />
      <IncomeExpenseChart transactions={transactions} />

      <TransactionForm onTransactionAdded={fetchTransactions} />

      <h2>All Transactions</h2>
      <TransactionFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
        onExport={exportToCSV}
      />
      <TransactionTable
        transactions={sortedTransactions}
        loading={loading}
        error={error}
        editingId={editingId}
        editingDraft={editingDraft}
        onEdit={editTransaction}
        onDelete={deleteTransaction}
        onEditChange={handleEditChange}
        onSave={updateTransaction}
        onCancel={cancelEdit}
      />
    </div>
  );
}

export default App;
