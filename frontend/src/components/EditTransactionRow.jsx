import { TRANSACTION_CATEGORIES } from "../constants";

function EditTransactionRow({
  draft,
  onChange,
  onSave,
  onCancel
}) {
  return (
    <tr>
      <td colSpan="6">
        <div className="edit-transaction">
          <h3>Edit Transaction</h3>

          <input
            type="text"
            value={draft.title}
            onChange={(event) => onChange("title", event.target.value)}
          />

          <input
            type="number"
            min="0.01"
            step="0.01"
            value={draft.amount}
            onChange={(event) => onChange("amount", event.target.value)}
          />

          <input
            type="date"
            value={
              draft.date
                ? new Date(draft.date).toISOString().split("T")[0]
                : ""
            }
            onChange={(event) => onChange("date", event.target.value)}
          />

          <select
            value={draft.category}
            onChange={(event) => onChange("category", event.target.value)}
          >
            {TRANSACTION_CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={draft.type}
            onChange={(event) => onChange("type", event.target.value)}
          >
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>

          <textarea
            value={draft.description || ""}
            onChange={(event) => onChange("description", event.target.value)}
          />

          <button onClick={onSave}>Save Changes</button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </td>
    </tr>
  );
}

export default EditTransactionRow;
