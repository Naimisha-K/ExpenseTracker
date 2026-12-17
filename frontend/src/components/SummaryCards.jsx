function SummaryCards({ totalIncome, totalExpenses, balance, totalTransactions }) {
  return (
    <>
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
    </>
  );
}

export default SummaryCards;
