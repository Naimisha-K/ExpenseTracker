
const express = require("express");
const router = express.Router();

const Transaction = require("../models/Transaction");

// Add a new transaction
router.post("/", async (req, res, next) => {
    try {
        const newTransaction = new Transaction(req.body);

        const savedTransaction = await newTransaction.save();

        res.status(201).json({
            message: "Transaction added successfully",
            transaction: savedTransaction
        });

    } catch (error) {
        next(error);
    }
});

// GET all transactions
router.get("/", async (req, res, next) => {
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
});


// UPDATE a transaction
router.put("/:id", async (req, res, next) => {
    try {
        const updatedTransaction = await Transaction.findByIdAndUpdate(
            req.params.id,
            req.body,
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
});


 // DELETE a transaction
router.delete("/:id", async (req, res, next) => {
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
});

module.exports = router;
