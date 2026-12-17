const mongoose = require("mongoose");
const os = require("os");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../app");
const Transaction = require("../models/Transaction");

let mongoServer;

const validTransaction = {
    title: "Groceries",
    amount: 42.5,
    category: "Food",
    type: "Expense",
    date: "2026-12-16",
    description: "Weekly shopping"
};

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create({
        binary: { version: "8.0.16" },
        instance: { dbName: "expense_tracker_test" }
    });
    // Workaround: under Jest, the MongoDB driver can't dynamically import its OS adapter,
// so the handshake fails ("Missing required sub-document 'driver'"). Passing Node's
// built-in os module fixes it. Test-only — the real app doesn't need this.
    await mongoose.connect(mongoServer.getUri(), {
        runtimeAdapters: { os }
    });
}, 120000);

afterEach(async () => {
    await Transaction.deleteMany({});
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
}, 120000);

describe("transaction API", () => {
    test("creates a transaction", async () => {
        const response = await request(app)
            .post("/api/transactions")
            .send({ ...validTransaction, unexpected: "ignored" });

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.transaction).toMatchObject({
            title: validTransaction.title,
            amount: validTransaction.amount,
            category: validTransaction.category,
            type: validTransaction.type
        });
        expect(response.body.transaction).not.toHaveProperty("unexpected");
    });

    test("returns validation errors for invalid transaction data", async () => {
        const response = await request(app)
            .post("/api/transactions")
            .send({ ...validTransaction, amount: -1 });

        expect(response.status).toBe(400);
        expect(response.body).toMatchObject({
            success: false,
            message: "Validation failed"
        });
        expect(response.body.errors).toEqual(
            expect.arrayContaining([
                expect.objectContaining({ field: "amount" })
            ])
        );
    });

    test("returns 400 for an invalid transaction id", async () => {
        const response = await request(app)
            .put("/api/transactions/abc")
            .send({ title: "Updated" });

        expect(response.status).toBe(400);
        expect(response.body).toMatchObject({
            success: false,
            message: "Invalid value"
        });
    });

    test("returns 404 when updating a transaction that does not exist", async () => {
        const id = new mongoose.Types.ObjectId().toString();
        const response = await request(app)
            .put(`/api/transactions/${id}`)
            .send({ title: "Updated" });

        expect(response.status).toBe(404);
        expect(response.body).toMatchObject({
            success: false,
            message: "Transaction not found"
        });
    });

    test("updates an existing transaction", async () => {
        const created = await Transaction.create(validTransaction);
        const response = await request(app)
            .put(`/api/transactions/${created.id}`)
            .send({
                ...validTransaction,
                title: "Updated groceries",
                unexpected: "ignored"
            });

        expect(response.status).toBe(200);
        expect(response.body.transaction.title).toBe("Updated groceries");
        expect(response.body.transaction).not.toHaveProperty("unexpected");
    });

    test("deletes an existing transaction", async () => {
        const created = await Transaction.create(validTransaction);
        const response = await request(app)
            .delete(`/api/transactions/${created.id}`);

        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            success: true,
            message: "Transaction deleted successfully"
        });
        await expect(Transaction.findById(created.id)).resolves.toBeNull();
    });

    test("returns 404 when deleting a transaction that does not exist", async () => {
        const id = new mongoose.Types.ObjectId().toString();
        const response = await request(app).delete(`/api/transactions/${id}`);

        expect(response.status).toBe(404);
        expect(response.body).toMatchObject({
            success: false,
            message: "Transaction not found"
        });
    });
});
