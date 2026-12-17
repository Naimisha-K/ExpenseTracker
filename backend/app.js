const express = require("express");
const cors = require("cors");
const transactionRoutes = require("./routes/transactionRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/transactions", transactionRoutes);

app.get("/", (req, res) => {
    res.send("Expense Tracker Backend is Running!");
});

app.use((req, res, next) => {
    const error = new Error("Route not found");
    error.status = 404;
    next(error);
});

app.use((error, req, res, next) => {
    let status = 500;
    let message = "Internal server error";
    let errors;

    if (error.name === "ValidationError") {
        status = 400;
        message = "Validation failed";
        errors = Object.values(error.errors).map(({ path, message: errorMessage }) => ({
            field: path,
            message: errorMessage
        }));
    } else if (error.name === "CastError") {
        status = 400;
        message = "Invalid value";
        errors = [{
            field: error.path,
            message: error.message
        }];
    } else if (error.type === "entity.parse.failed") {
        status = 400;
        message = "Malformed JSON";
    } else if (error.status === 404) {
        status = 404;
        message = error.message;
    }

    res.status(status).json({
        success: false,
        message,
        ...(errors && { errors })
    });
});

module.exports = app;
