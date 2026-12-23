import { useEffect, useMemo, useState } from "react";

const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Health",
  "Salary",
  "Other",
];

const STORAGE_KEY = "expense-tracker-items";

const today = () => new Date().toISOString().slice(0, 10);

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const loadItems = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};

export default function App() {
  const [items, setItems] = useState(loadItems);
  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "expense",
    category: "Food",
    date: today(),
  });
  const [month, setMonth] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const months = useMemo(
    () => [...new Set(items.map((i) => i.date.slice(0, 7)))].sort().reverse(),
    [items]
  );

  const visible = useMemo(
    () =>
      items
        .filter((i) => month === "all" || i.date.startsWith(month))
        .filter((i) => typeFilter === "all" || i.type === typeFilter)
        .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id),
    [items, month, typeFilter]
  );

  const totals = useMemo(() => {
    const scope = items.filter((i) => month === "all" || i.date.startsWith(month));
    const income = scope
      .filter((i) => i.type === "income")
      .reduce((s, i) => s + i.amount, 0);
    const expense = scope
      .filter((i) => i.type === "expense")
      .reduce((s, i) => s + i.amount, 0);
    return { income, expense, balance: income - expense };
  }, [items, month]);

  const byCategory = useMemo(() => {
    const map = {};
    items
      .filter((i) => i.type === "expense")
      .filter((i) => month === "all" || i.date.startsWith(month))
      .forEach((i) => {
        map[i.category] = (map[i.category] || 0) + i.amount;
      });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [items, month]);

  const maxCategory = byCategory.length ? byCategory[0][1] : 0;

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const addItem = (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim()) return setError("Please enter a title.");
    if (!amount || amount <= 0) return setError("Amount must be greater than 0.");
    setError("");
    setItems((prev) => [
      { id: Date.now(), ...form, title: form.title.trim(), amount },
      ...prev,
    ]);
    setForm((f) => ({ ...f, title: "", amount: "" }));
  };

  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const exportCsv = () => {
    const rows = [
      ["Date", "Title", "Type", "Category", "Amount"],
      ...visible.map((i) => [i.date, i.title, i.type, i.category, i.amount]),
    ];
    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "expenses.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header>
        <h1>Expense Tracker</h1>
        <p>Track your income and spending. Data stays in your browser.</p>
      </header>

      <section className="cards">
        <div className="card">
          <span>Balance</span>
          <strong className={totals.balance < 0 ? "neg" : ""}>
            {money(totals.balance)}
          </strong>
        </div>
        <div className="card income">
          <span>Income</span>
          <strong>{money(totals.income)}</strong>
        </div>
        <div className="card expense">
          <span>Expenses</span>
          <strong>{money(totals.expense)}</strong>
        </div>
      </section>

      <div className="grid">
        <form className="panel" onSubmit={addItem}>
          <h2>Add transaction</h2>
          <label>
            Title
            <input
              value={form.title}
              onChange={update("title")}
              placeholder="e.g. Groceries"
            />
          </label>
          <label>
            Amount (₹)
            <input
              type="number"
              min="0"
              value={form.amount}
              onChange={update("amount")}
              placeholder="0"
            />
          </label>
          <div className="row">
            <label>
              Type
              <select value={form.type} onChange={update("type")}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>
            <label>
              Category
              <select value={form.category} onChange={update("category")}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Date
            <input type="date" value={form.date} onChange={update("date")} />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit">Add</button>
        </form>

        <div className="panel">
          <h2>Spending by category</h2>
          {byCategory.length === 0 ? (
            <p className="muted">No expenses yet.</p>
          ) : (
            <ul className="bars">
              {byCategory.map(([cat, amt]) => (
                <li key={cat}>
                  <div className="bar-label">
                    <span>{cat}</span>
                    <span>{money(amt)}</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(amt / maxCategory) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <section className="panel">
        <div className="list-head">
          <h2>Transactions</h2>
          <div className="filters">
            <select value={month} onChange={(e) => setMonth(e.target.value)}>
              <option value="all">All months</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All types</option>
              <option value="expense">Expenses</option>
              <option value="income">Income</option>
            </select>
            <button
              type="button"
              className="ghost"
              onClick={exportCsv}
              disabled={!visible.length}
            >
              Export CSV
            </button>
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="muted">No transactions to show.</p>
        ) : (
          <ul className="list">
            {visible.map((i) => (
              <li key={i.id}>
                <div>
                  <strong>{i.title}</strong>
                  <small>
                    {i.category} · {i.date}
                  </small>
                </div>
                <div className="right">
                  <span className={i.type === "income" ? "pos" : "neg"}>
                    {i.type === "income" ? "+" : "-"}
                    {money(i.amount)}
                  </span>
                  <button
                    type="button"
                    className="icon"
                    aria-label={`Delete ${i.title}`}
                    onClick={() => removeItem(i.id)}
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
