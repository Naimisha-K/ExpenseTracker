import EditTransactionRow from "./EditTransactionRow";

function TransactionTable({
  transactions,
  loading,
  error,
  editingId,
  editingDraft,
  onEdit,
  onDelete,
  onEditChange,
  onSave,
  onCancel
}) {
  if (loading) {
    return <p>Loading transactions...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (transactions.length === 0) {
    return <p>No matching transactions found.</p>;
  }

  return (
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
          {transactions.map((transaction) => (
            transaction._id === editingId ? (
              <EditTransactionRow
                key={transaction._id}
                draft={editingDraft}
                onChange={onEditChange}
                onSave={onSave}
                onCancel={onCancel}
              />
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
                  <button onClick={() => onEdit(transaction)}>Edit</button>
                  <button onClick={() => onDelete(transaction._id)}>Delete</button>
                </td>
              </tr>
            )
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionTable;
