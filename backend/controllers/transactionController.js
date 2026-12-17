const Transaction = require("../models/Transaction");

const transactionFields = [
    "title",
    "amount",
    "category",
    "type",
    "date",
    "description"
];

const pickTransactionFields = (body) =>
    Object.fromEntries(
        transactionFields
            .filter((field) => Object.hasOwn(body, field))
            .map((field) => [field, body[field]])
    );

// Add a new transaction
const createTransaction = async (req, res, next) => {
    try {
        const newTransaction = new Transaction(pickTransactionFields(req.body));
        const savedTransaction = await newTransaction.save();

        res.status(201).json({
            success: true,
            message: "Transaction added successfully",
            transaction: savedTransaction
        });
    } catch (error) {
        next(error);
    }
};

// GET all transactions
const getTransactions = async (req, res, next) => {
    try {
        const transactions = await Transaction.find().sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: transactions.length,
            transactions
        });
    } catch (error) {
        next(error);
    }
};

// UPDATE a transaction
const updateTransaction = async (req, res, next) => {
    try {
        const updatedTransaction = await Transaction.findByIdAndUpdate(
            req.params.id,
            pickTransactionFields(req.body),
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedTransaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Transaction updated successfully",
            transaction: updatedTransaction
        });
    } catch (error) {
        next(error);
    }
};

// DELETE a transaction
const deleteTransaction = async (req, res, next) => {
    try {
        const deletedTransaction = await Transaction.findByIdAndDelete(
            req.params.id
        );

        if (!deletedTransaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Transaction deleted successfully",
            transaction: deletedTransaction
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createTransaction,
    getTransactions,
    updateTransaction,
    deleteTransaction
};
