function RecentTransactions({ transactions }) {
  return (
    <div className="recent-transactions">
      <h2>Recent Transactions</h2>

      {transactions.length === 0 ? (
        <p>No recent transactions available.</p>
      ) : (
        <ul>
          {transactions.map((transaction) => (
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
  );
}

export default RecentTransactions;
