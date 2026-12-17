
import { useState } from "react";
import API from "../services/api";

const getLocalDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

function TransactionForm({ onTransactionAdded }) {
    const [formData, setFormData] = useState({
        title: "",
        amount: "",
        category: "Food",
        type: "Expense",
        date: getLocalDate(),
        description: ""
    });

    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

        setErrorMessage("");
        setSuccessMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const title = formData.title.trim();
        const amount = Number(formData.amount);

        // Validate title
        if (!title) {
            setErrorMessage("Please enter a transaction title.");
            return;
        }

        // Validate amount
        if (!formData.amount || !Number.isFinite(amount) || amount <= 0) {
            setErrorMessage("Please enter a valid amount greater than zero.");
            return;
        }

        // Validate date
        if (!formData.date) {
            setErrorMessage("Please select a transaction date.");
            return;
        }

        if (isSubmitting) return;

        try {
            setIsSubmitting(true);
            setErrorMessage("");

            await API.post("/transactions", {
                ...formData,
                title,
                amount
            });

            setSuccessMessage("Transaction added successfully!");

            setFormData({
                title: "",
                amount: "",
                category: "Food",
                type: "Expense",
                date: getLocalDate(),
                description: ""
            });

            onTransactionAdded();

        } catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                "Failed to add transaction. Please try again."
            );

            console.error(error);

        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div>
            <h2>Add Transaction</h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    name="title"
                    placeholder="Transaction Title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />

                <input
                    type="number"
                    name="amount"
                    placeholder="Amount"
                    value={formData.amount}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                />

                <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                />

                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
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
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                >
                    <option value="Income">Income</option>
                    <option value="Expense">Expense</option>
                </select>

                <textarea
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleChange}
                />
                {errorMessage && (
                    <p className="error-message">
    {errorMessage}
</p>
                )}
                {successMessage && (
                    <p className="success-message">
    {successMessage}
</p>
                )}

                <button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Adding..." : "Add Transaction"}
                </button>

            </form>
        </div>
    );
}

export default TransactionForm;
