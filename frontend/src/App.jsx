import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/repairs";

const CATEGORIES = [
  "All",
  "Laptops",
  "Phones",
  "Audio & Amps",
  "Consoles & TVs",
  "Other",
];

const STATUSES = ["Pending Quote", "Quoted", "In Repair", "Completed"];

const emptyForm = {
  customerName: "",
  contactInfo: "",
  deviceCategory: "Laptops",
  brandAndModel: "",
  issueDescription: "",
  serviceMode: "Drop-off",
  estimatedQuote: 0,
  status: "Pending Quote",
};

export default function App() {
  const [repairs, setRepairs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  // READ: Load repair/quotation requests from Express + MongoDB
  const loadRepairs = async (category = selectedCategory) => {
    try {
      const query =
        category !== "All" ? `?category=${encodeURIComponent(category)}` : "";
      const res = await fetch(`${API_URL}${query}`);
      const data = await res.json();
      setRepairs(Array.isArray(data) ? data : []);
    } catch {
      setMessage("Could not load repair requests. Is the backend running?");
    }
  };

  useEffect(() => {
    loadRepairs(selectedCategory);
  }, [selectedCategory]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "estimatedQuote" ? Number(value) : value,
    }));
  };

  // CREATE (POST) or UPDATE (PUT)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setForm(emptyForm);
      setEditingId(null);
      setMessage(
        editingId ? "Quotation updated in database." : "Quotation request saved!"
      );
      loadRepairs(selectedCategory);
    } else {
      const err = await res.json();
      setMessage(err.message || "Could not save request.");
    }
  };

  const startEdit = (item) => {
    setEditingId(item._id);
    setForm({
      customerName: item.customerName,
      contactInfo: item.contactInfo,
      deviceCategory: item.deviceCategory,
      brandAndModel: item.brandAndModel,
      issueDescription: item.issueDescription,
      serviceMode: item.serviceMode,
      estimatedQuote: item.estimatedQuote ?? 0,
      status: item.status || "Pending Quote",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DELETE
  const handleDelete = async (id) => {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage("Quotation deleted.");
      loadRepairs(selectedCategory);
    }
  };

  return (
    <main
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: "2rem 1.25rem",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "1.75rem" }}>
            Electronics Repair &amp; Quotation Desk
          </h1>
          <p style={{ margin: "0.25rem 0 0", color: "#555" }}>
            Submit a device issue for an estimate and manage active repair
            quotes.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: "0.45rem 0.85rem",
                borderRadius: 6,
                border: "1px solid #ccc",
                background: selectedCategory === cat ? "#18181b" : "#fff",
                color: selectedCategory === cat ? "#fff" : "#18181b",
                cursor: "pointer",
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <section
        style={{
          background: "#f7f7f5",
          padding: "1.25rem",
          borderRadius: 10,
          border: "1px solid #e5e5e0",
          marginBottom: "2rem",
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>
          {editingId ? "Edit Quotation / Repair Status" : "Request Quotation"}
        </h2>
        {message && (
          <p style={{ color: "#14532d", fontWeight: 500 }}>{message}</p>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "0.75rem",
          }}
        >
          <input
            name="customerName"
            placeholder="Customer Name *"
            value={form.customerName}
            onChange={handleChange}
            required
          />
          <input
            name="contactInfo"
            placeholder="Email or Phone *"
            value={form.contactInfo}
            onChange={handleChange}
            required
          />
          <select
            name="deviceCategory"
            value={form.deviceCategory}
            onChange={handleChange}
          >
            {CATEGORIES.filter((c) => c !== "All").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            name="brandAndModel"
            placeholder="Brand & Model (e.g. MacBook Air M1) *"
            value={form.brandAndModel}
            onChange={handleChange}
            required
          />
          <select
            name="serviceMode"
            value={form.serviceMode}
            onChange={handleChange}
          >
            <option value="Drop-off">Drop-off</option>
            <option value="Pickup">Pickup</option>
            <option value="On-site">On-site</option>
          </select>
          <input
            type="number"
            min="0"
            name="estimatedQuote"
            placeholder="Estimated Quote (₱)"
            value={form.estimatedQuote}
            onChange={handleChange}
          />
          <select name="status" value={form.status} onChange={handleChange}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            name="issueDescription"
            placeholder="Describe the problem *"
            value={form.issueDescription}
            onChange={handleChange}
            required
            style={{ gridColumn: "1 / -1" }}
          />
          <div style={{ gridColumn: "1 / -1", display: "flex", gap: "0.5rem" }}>
            <button
              type="submit"
              style={{
                padding: "0.6rem 1.1rem",
                background: "#18181b",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                cursor: "pointer",
              }}
            >
              {editingId ? "Save Changes" : "Request Quotation"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                  background: "#fff",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "1rem",
        }}
      >
        {repairs.map((item) => (
          <article
            key={item._id}
            style={{
              border: "1px solid #e2e2e2",
              borderRadius: 10,
              padding: "1rem",
              background: "#fff",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.85rem",
                color: "#555",
              }}
            >
              <span>
                {item.deviceCategory} • {item.serviceMode}
              </span>
              <strong>{item.status}</strong>
            </div>

            <h3 style={{ margin: "0.4rem 0 0.25rem" }}>{item.brandAndModel}</h3>
            <p style={{ margin: "0 0 0.5rem", fontSize: "0.9rem", color: "#333" }}>
              {item.issueDescription}
            </p>
            <p style={{ margin: "0 0 0.25rem", fontSize: "0.85rem" }}>
              <strong>Customer:</strong> {item.customerName} ({item.contactInfo})
            </p>
            <p style={{ margin: "0 0 0.75rem", fontWeight: 600 }}>
              Quote: ₱{Number(item.estimatedQuote || 0).toLocaleString()}
            </p>

            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                onClick={() => startEdit(item)}
                style={{
                  padding: "0.4rem 0.75rem",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                  background: "#fafafa",
                  cursor: "pointer",
                }}
              >
                Edit
              </button>
              <button
                onClick={() => handleDelete(item._id)}
                style={{
                  padding: "0.4rem 0.75rem",
                  borderRadius: 6,
                  border: "1px solid #fecaca",
                  background: "#fef2f2",
                  color: "#991b1b",
                  cursor: "pointer",
                }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}