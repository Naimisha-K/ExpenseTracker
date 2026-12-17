# Expense Tracker (MERN)

A full-stack app for recording income and expenses, so you can see your balance and where your money goes.

**The problem:** small everyday spending (food, travel, bills) is easy to lose track of, and most people only notice at the end of the month. This app gives one place to log every transaction, search and filter them, and see the totals and category breakdown at a glance.

## Features
- Add, edit and delete transactions (title, amount, income/expense, category, date, description)
- Dashboard cards: total income, total expenses, current balance, number of transactions
- Recent transactions (latest 5)
- Pie chart of expenses by category, bar chart of income vs expenses
- Search by title, filter by category, sort by date or amount
- Export all transactions to CSV
- Validation on both sides: the form checks input before sending, and the API rejects invalid data with clear JSON errors
- Loading, empty and error states

## Tech stack
| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, Axios, Recharts |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose 9 |
| Testing | Jest, Supertest, mongodb-memory-server |
| AI assistant | Code0 (CodeZero) VS Code extension, using GitHub Copilot CLI |

## Architecture
```
React (Vite, localhost:5173)
   │  Axios  (src/services/api.js)
   ▼
Express API (localhost:5000)
      app.js: routes → controllers → Mongoose model
           unknown routes → 404 handler
           all errors     → central error handler (JSON)
   server.js: connects to MongoDB, then starts listening
   ▼
MongoDB (transactions collection)
```

```
ExpenseTracker/
├── backend/
│   ├── app.js                       Express app, middleware, error handling
│   ├── server.js                    DB connection + server start
│   ├── controllers/                 request handlers (create, list, update, delete)
│   ├── routes/transactionRoutes.js  maps URLs to controllers
│   ├── models/Transaction.js
│   └── tests/transactions.test.js
└── frontend/
    └── src/
        ├── services/api.js          Axios instance (URL from VITE_API_URL)
        ├── constants.js             shared category list
        ├── components/              SummaryCards, RecentTransactions, TransactionForm,
        │                            TransactionFilters, TransactionTable, EditTransactionRow,
        │                            ExpensePieChart, IncomeExpenseChart
        └── App.jsx                  state, data loading, wiring components together
```

### API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/transactions` | List all transactions (newest first) |
| POST | `/api/transactions` | Create a transaction |
| PUT | `/api/transactions/:id` | Update a transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |

Errors are always JSON: `{ "success": false, "message": "...", "errors": [...] }`
- 400: validation failure, invalid ID, malformed JSON
- 404: transaction or route not found
- 500: unexpected server error

## Setup
Requirements: Node.js 22+, MongoDB running locally (or a MongoDB Atlas connection string).

```bash
git clone https://github.com/Naimisha-K/ExpenseTracker.git
cd ExpenseTracker

cd backend
npm install
copy .env.example .env        # macOS/Linux: cp .env.example .env

cd ../frontend
npm install
copy .env.example .env        # macOS/Linux: cp .env.example .env
```

## Running the app
Use two terminals:
```bash
# Terminal 1 – API on http://localhost:5000
cd backend
npm run dev

# Terminal 2 – app on http://localhost:5173
cd frontend
npm run dev
```

## Testing
```bash
cd backend
npm test
```
The tests start their own in-memory MongoDB, so they never touch your real data and don't need MongoDB running. The first run downloads a MongoDB binary, so it takes longer.

**Automated (7 tests, all passing):** create a transaction, reject invalid data, 400 for an invalid ID, 404 for updating or deleting a missing transaction, update, and delete.


**Manual checks:**
| Workflow | Result |
|---|---|
| Add a transaction → it appears in the list, cards and charts | ✅ |
| Submit with empty title or zero amount → error shown, nothing saved | ✅ |
| Edit → type a new amount → totals don't change until Save | ✅ |
| Cancel edit → original values remain | ✅ |
| Delete → confirm prompt → removed everywhere | ✅ |
| Search, category filter, sort | ✅ |
| Export CSV → file opens correctly in Excel | ✅ |
| Invalid ID / bad data / malformed JSON / unknown route in Postman → JSON 400/404 | ✅ |

### Bugs found and fixed
| Bug | Cause | Fix |
|---|---|---|
| Invalid IDs and invalid data returned 500 | Every `catch` block hardcoded status 500 | Central Express error handler maps Mongoose `CastError`/`ValidationError` and bad JSON to 400, unknown routes to 404 |
| Date field defaulted to yesterday between 12:00 and 5:30 am IST | `toISOString()` returns the UTC date | Build the default date from local year/month/day |
| Totals and charts changed while editing, before Save | Edit inputs wrote straight into the main transactions list | Edits now go into a separate draft that's only applied after a successful save |
| Tests couldn't connect to the in-memory database | Under Jest, the MongoDB driver's dynamic OS-adapter import fails, so the connection handshake is rejected | Pass Node's `os` module to the driver in the test file only |
| Mongoose deprecation warning for `new: true` | Option deprecated in Mongoose 9 | Replaced with `returnDocument: "after"` |

## Screenshots
| Dashboard | Recent transactions |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Recent](docs/screenshots/recenttransactions.png) |

| Expenses by category | Income vs expenses |
|---|---|
| ![Pie chart](docs/screenshots/charts.png) | ![Bar chart](docs/screenshots/income-vs-expenses.png) |

| Add transaction | All transactions (search, filter, sort, CSV) |
|---|---|
| ![Add](docs/screenshots/AddTransaction.png) | ![All](docs/screenshots/AllTransactions.png) |

| Validation error | Editing a transaction |
|---|---|
| ![Validation](docs/screenshots/validation.png) | ![Edit](docs/screenshots/edit.png) |

| Data in MongoDB Compass | Tests passing |
|---|---|
| ![Compass](docs/screenshots/MongoDb.png) | ![Tests](docs/screenshots/tests.png) |

## AI development experience (Code0)

I used Code0 (CodeZero) in VS Code with GitHub Copilot CLI as the AI provider.

The first thing I learned is that Code0 doesn't have its own model. It runs through an agent CLI on your machine. My first prompt failed with "GitHub Copilot CLI is not installed", so I installed it with `npm install -g @github/copilot`, signed in with `/login`, restarted VS Code, and then it worked.

Code0 works plan-first. For each task it explained the cause, wrote a short plan (context, approach, verification), and only changed files after I approved it. I kept it in "asks first" mode and worked directly on `main` instead of the auto-generated branch names, committing each fix separately so the history shows each step.

My rule was: don't accept a change until I've read the diff and tested it myself. That mattered. Code0 was strong at explaining *why* something was broken, but its first choice wasn't always the one that worked (see task 4), and its tests didn't cover every case I would have written.

### Tasks where I used Code0

**1. Centralized API error handling (API development / error handling)**
- *Asked:* why `PUT /api/transactions/abc` returned 500, and to add JSON error handling for validation errors, invalid IDs, malformed JSON and unknown routes.
- *How it helped:* explained that every `catch` block hardcoded 500 and that unknown routes fell through to Express's HTML page; planned and added a central error handler and 404 handler.
- *What I verified:* middleware order, the 4-argument error handler signature; re-tested every case in Postman (before: 500 / HTML, after: 400 / 404 JSON) and normal add/edit/delete in the app.
- *Outcome:* consistent JSON errors with correct status codes.

**2. Wrong default date (debugging)**
- *Asked:* Between 12:00 am and 5:30 am IST, the date field defaults to yesterday. Why? Fix it so it uses the user's local date.
- *How it helped:* identified that `toISOString()` returns the UTC date, which is the previous day in India before 5:30 am, and added a local-date helper.
- *What I verified:* it was applied in both places (initial state and reset after submit); added a transaction and checked the date field showed today's date.
- *Outcome:* the form always defaults to today's local date.

**3. Edit changing totals before save (refactoring)**
- *Asked:* When I edit a transaction, the dashboard totals and charts update while I'm typing, before I click Save. Explain the cause and refactor so edits are held in a separate draft state and only applied after a successful save. Remove the isEditing flag from the transactions array
- *How it helped:* moved edits into a separate `editingDraft` state and removed the `isEditing` flag that was being mixed into server data.
- *What I verified:* read the diff line by line; typed a large amount while editing and confirmed totals and charts didn't move; tested Cancel and Save.
- *Outcome:* totals only change after a successful save; Cancel no longer refetches everything.

**4. API integration tests (testing)**
- *Asked:* to separate the Express app from server startup, then add Jest + Supertest tests using an isolated database.
- *How it helped:* split `app.js` / `server.js` cleanly. Its first attempt at the tests failed with `Missing required sub-document 'driver'`. It tried pinning MongoDB 8.0.16, still failed, and stopped instead of marking the task done. It then diagnosed that Jest blocked the driver's OS-adapter import and fixed it by passing Node's `os` module explicitly.
- *What I verified:* used `git grep` to confirm the workaround is only in the test file, not app code; ran `npm test` myself (7 passing); fixed the Mongoose `new` deprecation warning it pointed out and confirmed the warnings disappeared. I also deliberately changed the amount validation to allow negative numbers: the validation test failed (amount -1 was saved with 201 instead of rejected with 400), and restoring the rule made all 7 tests pass again.
- *Outcome:* 7 passing tests that never touch real data.

**5. Refactoring for maintainability (refactoring / code quality)**
- *Asked:* to split the 450-line App.jsx into components with a shared category list, move the API handlers into controllers, only accept known fields from req.body, make responses consistent, and read the API URL from an environment variable.
- *How it helped:* created SummaryCards, RecentTransactions, TransactionFilters, TransactionTable and EditTransactionRow; moved categories into constants.js (they were copy-pasted in 3 places); added a controllers folder and field whitelisting.
- *What I verified:* checked the test changes didn't remove any assertions, only added checks; noticed that the new "unexpected field is ignored" assertion would pass even without the whitelist, because Mongoose's strict mode already drops unknown fields, so it doesn't really prove the whitelist works; ran `npm test` (all passing) to confirm the backend refactor didn't change behaviour; ran `npm run build` and clicked through every feature in the app.
- *Outcome:* App.jsx went from 450 lines to 228; categories are defined once; the backend follows routes → controllers → model.

## Known limitations
- Single user, no login or authentication
- One currency (INR)
- All transactions load at once
- Totals are all-time, with no monthly view yet
- The server doesn't reject future dates, and "Salary" can be logged as an expense
- No automated frontend tests
- Deleting a transaction while it's being edited leaves stale edit state