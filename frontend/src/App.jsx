import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/repairs";
const CATEGORIES = ["All", "Laptops", "Phones", "Audio & Amps", "Consoles & TVs", "Other"];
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
  const [role, setRole] = useState("customer"); // "customer" | "admin"
  const [customerTab, setCustomerTab] = useState("home"); // "home" | "request" | "track"
  const [repairs, setRepairs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const loadRepairs = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setRepairs(Array.isArray(data) ? data : []);
    } catch {
      setMessage("Could not connect to backend server (localhost:5000).");
    }
  };

  useEffect(() => {
    loadRepairs();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "estimatedQuote" ? Number(value) : value,
    }));
  };

  // CREATE (Customer or Admin) & UPDATE (Admin)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;

    const payload =
      role === "customer"
        ? {
            customerName: form.customerName,
            contactInfo: form.contactInfo,
            deviceCategory: form.deviceCategory,
            brandAndModel: form.brandAndModel,
            issueDescription: form.issueDescription,
            serviceMode: form.serviceMode,
            estimatedQuote: 0,
            status: "Pending Quote",
          }
        : form;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setForm(emptyForm);
      setEditingId(null);
      setMessage(
        editingId
          ? "Repair quotation updated successfully."
          : "Quotation request submitted! You can track its status anytime."
      );
      loadRepairs();
      if (role === "customer") setCustomerTab("track");
    } else {
      const err = await res.json();
      setMessage(err.message || "Error saving request.");
    }
  };

  const startAdminEdit = (item) => {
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

  const handleDelete = async (id) => {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage("Repair record deleted.");
      loadRepairs();
    }
  };

  // Filter repairs by category and search bar
  const filteredRepairs = repairs.filter((item) => {
    const matchesCat =
      selectedCategory === "All" || item.deviceCategory === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      item.customerName?.toLowerCase().includes(q) ||
      item.contactInfo?.toLowerCase().includes(q) ||
      item.brandAndModel?.toLowerCase().includes(q) ||
      item.issueDescription?.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const statusBadgeColor = (status) => {
    switch (status) {
      case "Completed":
        return { bg: "#dcfce7", text: "#166534" };
      case "In Repair":
        return { bg: "#dbeafe", text: "#1e40af" };
      case "Quoted":
        return { bg: "#fef9c3", text: "#854d0e" };
      default:
        return { bg: "#f1f5f9", text: "#475569" };
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* Top Portal Bar (Inspired by NUIS Manila Header) */}
      <header
        style={{
          backgroundColor: "#112234",
          color: "#ffffff",
          borderBottom: "4px solid #ffa216",
          padding: "0.75rem 1.75rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "1.2rem", letterSpacing: "2px" }}>⋮⋮⋮</span>
          <strong style={{ fontSize: "1.05rem", letterSpacing: "0.5px" }}>
            STILLWORK REPAIRS
          </strong>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {/* Role Switcher */}
          <div
            style={{
              background: "rgba(0,0,0,0.25)",
              padding: "0.25rem",
              borderRadius: 6,
              display: "flex",
              gap: "0.25rem",
            }}
          >
            <button
              onClick={() => {
                setRole("customer");
                setEditingId(null);
                setForm(emptyForm);
                setMessage("");
              }}
              style={{
                padding: "0.35rem 0.8rem",
                border: "none",
                borderRadius: 4,
                fontWeight: 600,
                fontSize: "0.85rem",
                cursor: "pointer",
                background: role === "customer" ? "#ffffff" : "transparent",
                color: role === "customer" ? "#8b1e24" : "#ffffff",
              }}
            >
              Client
            </button>
            <button
              onClick={() => {
                setRole("admin");
                setMessage("");
              }}
              style={{
                padding: "0.35rem 0.8rem",
                border: "none",
                borderRadius: 4,
                fontWeight: 600,
                fontSize: "0.85rem",
                cursor: "pointer",
                background: role === "admin" ? "#ffffff" : "transparent",
                color: role === "admin" ? "#8b1e24" : "#ffffff",
              }}
            >
              Admin
            </button>
          </div>

          <span style={{ fontSize: "0.9rem" }}>
            Hi, <strong>{role === "admin" ? "Admin Technician" : "Rephael Luke"}</strong>
          </span>
        </div>
      </header>

      {/* Sub-header Greeting */}
      <div style={{ padding: "1.1rem 1.75rem 0.25rem" }}>
        <p style={{ margin: 0, fontWeight: 600, fontSize: "1rem", color: "#1e293b" }}>
          {role === "admin"
            ? "Good morning, welcome to your admin control center!"
            : "Good morning, welcome to StillWork Electronics Repair & Quotation Desk!"}
        </p>
      </div>

      {/* Main Content Container */}
      <main style={{ flex: 1, maxWidth: 1080, width: "100%", margin: "0 auto", padding: "1.25rem 1.5rem 3rem" }}>
        {/* Section Title + Search Bar (Matches NUIS Home + Search layout) */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e2e8f0",
            paddingBottom: "0.85rem",
            marginBottom: "1.5rem",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <span style={{ fontSize: "1.4rem", color: "#1e3a8a" }}>⌂</span>
            <h1 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600, color: "#1e293b" }}>
              {role === "admin"
                ? "Admin Control Center — Quotation & Repair Management"
                : customerTab === "home"
                ? "Customer Home"
                : customerTab === "request"
                ? "Request a Repair Quotation"
                : "Track Repair & Quotations"}
            </h1>
            {role === "customer" && customerTab !== "home" && (
              <button
                onClick={() => setCustomerTab("home")}
                style={{
                  marginLeft: "0.75rem",
                  padding: "0.25rem 0.65rem",
                  fontSize: "0.8rem",
                  borderRadius: 4,
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#334155",
                  cursor: "pointer",
                }}
              >
                ← Back to Home
              </button>
            )}
          </div>

          <input
            type="text"
            placeholder="🔍 Search device, customer, issue..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (role === "customer" && customerTab === "home" && e.target.value) {
                setCustomerTab("track");
              }
            }}
            style={{
              padding: "0.45rem 0.85rem",
              borderRadius: 4,
              border: "1px solid #cbd5e1",
              background: "#ffffff",
              color: "#1e293b",
              minWidth: 240,
              fontSize: "0.9rem",
            }}
          />
        </div>

        {message && (
          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              color: "#166534",
              padding: "0.75rem 1rem",
              borderRadius: 6,
              marginBottom: "1.25rem",
              fontWeight: 500,
            }}
          >
            {message}
          </div>
        )}

        {/* ==================== CUSTOMER END ==================== */}
        {role === "customer" && customerTab === "home" && (
          <section
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.25rem",
            }}
          >
            {/* Module Card 1: Request Quotation */}
            <div
              onClick={() => setCustomerTab("request")}
              style={moduleCardStyle}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.9rem" }}>
                <span style={{ fontSize: "1.6rem", color: "#15803d" }}>📝</span>
                <div>
                  <h3 style={moduleTitleStyle}>Request Quotation</h3>
                  <p style={moduleDescStyle}>
                    Submit your laptop, phone, console, or audio gear issue to get an estimated repair quote.
                  </p>
                </div>
              </div>
            </div>

            {/* Module Card 2: Track Repairs */}
            <div
              onClick={() => setCustomerTab("track")}
              style={moduleCardStyle}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.9rem" }}>
                <span style={{ fontSize: "1.6rem", color: "#1d4ed8" }}>🔧</span>
                <div>
                  <h3 style={moduleTitleStyle}>Track Repair &amp; Quotes</h3>
                  <p style={moduleDescStyle}>
                    View submitted repair tickets, check technician price quotes (₱), and monitor repair progress.
                  </p>
                </div>
              </div>
            </div>

            {/* Module Card 3: Service Modes */}
            <div
              onClick={() => setCustomerTab("request")}
              style={moduleCardStyle}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.9rem" }}>
                <span style={{ fontSize: "1.6rem", color: "#0369a1" }}>📦</span>
                <div>
                  <h3 style={moduleTitleStyle}>Drop-off, Pickup &amp; On-site</h3>
                  <p style={moduleDescStyle}>
                    Flexible repair service options across laptops, mobile devices, audio amplifiers, and consoles.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Customer: Request Quotation Form */}
        {role === "customer" && customerTab === "request" && (
          <section style={panelStyle}>
            <h2 style={{ marginTop: 0, fontSize: "1.15rem", color: "#1e293b" }}>
              Submit Device for Quotation
            </h2>
            <form onSubmit={handleSubmit} style={formGridStyle}>
              <input
                name="customerName"
                placeholder="Your Full Name *"
                value={form.customerName}
                onChange={handleChange}
                required
                style={inputStyle}
              />
              <input
                name="contactInfo"
                placeholder="Email or Mobile Number *"
                value={form.contactInfo}
                onChange={handleChange}
                required
                style={inputStyle}
              />
              <select
                name="deviceCategory"
                value={form.deviceCategory}
                onChange={handleChange}
                style={inputStyle}
              >
                {CATEGORIES.filter((c) => c !== "All").map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                name="brandAndModel"
                placeholder="Brand & Model (e.g. Dell XPS 13) *"
                value={form.brandAndModel}
                onChange={handleChange}
                required
                style={inputStyle}
              />
              <select
                name="serviceMode"
                value={form.serviceMode}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="Drop-off">Drop-off at Service Center</option>
                <option value="Pickup">Courier Pickup</option>
                <option value="On-site">On-site Technician</option>
              </select>
              <input
                name="issueDescription"
                placeholder="Describe the hardware or software problem *"
                value={form.issueDescription}
                onChange={handleChange}
                required
                style={{ ...inputStyle, gridColumn: "1 / -1" }}
              />
              <div style={{ gridColumn: "1 / -1", display: "flex", gap: "0.6rem" }}>
                <button type="submit" style={primaryBtnStyle}>
                  Submit Quotation Request
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerTab("home")}
                  style={secondaryBtnStyle}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Customer: Track Repairs (Read-Only View) */}
        {role === "customer" && customerTab === "track" && (
          <section>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={filterBtnStyle(selectedCategory === cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div style={cardsGridStyle}>
              {filteredRepairs.map((item) => {
                const badge = statusBadgeColor(item.status);
                return (
                  <article key={item._id} style={ticketCardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                      <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>
                        {item.deviceCategory} • {item.serviceMode}
                      </span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          padding: "0.2rem 0.55rem",
                          borderRadius: 999,
                          background: badge.bg,
                          color: badge.text,
                        }}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 style={{ margin: "0 0 0.35rem", color: "#0f172a", fontSize: "1.05rem" }}>
                      {item.brandAndModel}
                    </h3>
                    <p style={{ margin: "0 0 0.65rem", fontSize: "0.88rem", color: "#475569" }}>
                      {item.issueDescription}
                    </p>
                    <p style={{ margin: "0 0 0.25rem", fontSize: "0.83rem", color: "#334155" }}>
                      <strong>Customer:</strong> {item.customerName}
                    </p>
                    <p style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#8b1e24" }}>
                      Estimated Quote: ₱{Number(item.estimatedQuote || 0).toLocaleString()}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ==================== ADMIN END ==================== */}
        {role === "admin" && (
          <>
            {/* Admin Quick Stats */}
            <section
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "1rem",
                marginBottom: "1.5rem",
              }}
            >
              <div style={statCardStyle}>
                <span style={statLabelStyle}>Total Tickets</span>
                <strong style={statValueStyle}>{repairs.length}</strong>
              </div>
              <div style={statCardStyle}>
                <span style={statLabelStyle}>Pending Quote</span>
                <strong style={statValueStyle}>
                  {repairs.filter((r) => r.status === "Pending Quote").length}
                </strong>
              </div>
              <div style={statCardStyle}>
                <span style={statLabelStyle}>In Repair</span>
                <strong style={statValueStyle}>
                  {repairs.filter((r) => r.status === "In Repair").length}
                </strong>
              </div>
              <div style={statCardStyle}>
                <span style={statLabelStyle}>Completed</span>
                <strong style={statValueStyle}>
                  {repairs.filter((r) => r.status === "Completed").length}
                </strong>
              </div>
            </section>

            {/* Admin Create / Edit Quotation Form */}
            <section style={panelStyle}>
              <h2 style={{ marginTop: 0, fontSize: "1.1rem", color: "#1e293b" }}>
                {editingId
                  ? `Update Ticket & Set Quote (${form.brandAndModel})`
                  : "Create Walk-in Repair / Quotation Ticket"}
              </h2>
              <form onSubmit={handleSubmit} style={formGridStyle}>
                <input
                  name="customerName"
                  placeholder="Customer Name *"
                  value={form.customerName}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
                <input
                  name="contactInfo"
                  placeholder="Email or Phone *"
                  value={form.contactInfo}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
                <select
                  name="deviceCategory"
                  value={form.deviceCategory}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  name="brandAndModel"
                  placeholder="Brand & Model *"
                  value={form.brandAndModel}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
                <select
                  name="serviceMode"
                  value={form.serviceMode}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  <option value="Drop-off">Drop-off</option>
                  <option value="Pickup">Pickup</option>
                  <option value="On-site">On-site</option>
                </select>
                <input
                  type="number"
                  min="0"
                  name="estimatedQuote"
                  placeholder="Set Quote Amount (₱)"
                  value={form.estimatedQuote}
                  onChange={handleChange}
                  style={inputStyle}
                />
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  style={inputStyle}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input
                  name="issueDescription"
                  placeholder="Issue Description / Technician Notes *"
                  value={form.issueDescription}
                  onChange={handleChange}
                  required
                  style={{ ...inputStyle, gridColumn: "1 / -1" }}
                />
                <div style={{ gridColumn: "1 / -1", display: "flex", gap: "0.6rem" }}>
                  <button type="submit" style={primaryBtnStyle}>
                    {editingId ? "Save Quote & Status" : "Add Repair Ticket"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setForm(emptyForm);
                      }}
                      style={secondaryBtnStyle}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </section>

            {/* Admin Category Filter + Ticket Cards */}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1rem" }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={filterBtnStyle(selectedCategory === cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <section style={cardsGridStyle}>
              {filteredRepairs.map((item) => {
                const badge = statusBadgeColor(item.status);
                return (
                  <article key={item._id} style={ticketCardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                      <span style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 600 }}>
                        {item.deviceCategory} • {item.serviceMode}
                      </span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          padding: "0.2rem 0.55rem",
                          borderRadius: 999,
                          background: badge.bg,
                          color: badge.text,
                        }}
                      >
                        {item.status}
                      </span>
                    </div>

                    <h3 style={{ margin: "0 0 0.35rem", color: "#0f172a", fontSize: "1.05rem" }}>
                      {item.brandAndModel}
                    </h3>
                    <p style={{ margin: "0 0 0.65rem", fontSize: "0.88rem", color: "#475569" }}>
                      {item.issueDescription}
                    </p>
                    <p style={{ margin: "0 0 0.25rem", fontSize: "0.83rem", color: "#334155" }}>
                      <strong>Customer:</strong> {item.customerName} ({item.contactInfo})
                    </p>
                    <p style={{ margin: "0 0 0.85rem", fontSize: "0.95rem", fontWeight: 700, color: "#8b1e24" }}>
                      Quote: ₱{Number(item.estimatedQuote || 0).toLocaleString()}
                    </p>

                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        onClick={() => startAdminEdit(item)}
                        style={{
                          padding: "0.4rem 0.8rem",
                          borderRadius: 5,
                          border: "1px solid #cbd5e1",
                          background: "#f8fafc",
                          color: "#0f172a",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Edit / Quote
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        style={{
                          padding: "0.4rem 0.8rem",
                          borderRadius: 5,
                          border: "1px solid #fecaca",
                          background: "#fef2f2",
                          color: "#b91c1c",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}
      </main>

      {/* Bottom Footer (Matches Reference Layout) */}
      <footer
        style={{
          borderTop: "1px solid #e2e8f0",
          background: "#ffffff",
          padding: "0.75rem 1.75rem",
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.8rem",
          color: "#64748b",
        }}
      >
        <span>
          <strong style={{ color: "#1d4ed8" }}>StillWork Electronics Repair</strong> © 2026
        </span>
        <span>Customer &amp; Admin Service Portal</span>
      </footer>
    </div>
  );
}

/* Shared Light-Portal Styles */
const moduleCardStyle = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 6,
  padding: "1.35rem",
  boxShadow: "0 2px 6px rgba(15, 23, 42, 0.05)",
  cursor: "pointer",
};

const moduleTitleStyle = {
  margin: "0 0 0.35rem",
  fontSize: "1rem",
  color: "#1d4ed8",
  fontWeight: 600,
};

const moduleDescStyle = {
  margin: 0,
  fontSize: "0.85rem",
  color: "#64748b",
  lineHeight: 1.45,
};

const panelStyle = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  padding: "1.35rem",
  boxShadow: "0 2px 6px rgba(15, 23, 42, 0.04)",
  marginBottom: "1.5rem",
};

const formGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "0.8rem",
};

const inputStyle = {
  padding: "0.55rem 0.75rem",
  borderRadius: 5,
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#0f172a",
  fontSize: "0.9rem",
};

const primaryBtnStyle = {
  padding: "0.6rem 1.2rem",
  borderRadius: 5,
  border: "none",
  background: "#8b1e24",
  color: "#ffffff",
  fontWeight: 600,
  cursor: "pointer",
};

const secondaryBtnStyle = {
  padding: "0.6rem 1.1rem",
  borderRadius: 5,
  border: "1px solid #cbd5e1",
  background: "#ffffff",
  color: "#334155",
  fontWeight: 600,
  cursor: "pointer",
};

const filterBtnStyle = (active) => ({
  padding: "0.4rem 0.85rem",
  borderRadius: 5,
  border: active ? "1px solid #8b1e24" : "1px solid #cbd5e1",
  background: active ? "#8b1e24" : "#ffffff",
  color: active ? "#ffffff" : "#334155",
  fontWeight: 600,
  fontSize: "0.85rem",
  cursor: "pointer",
});

const cardsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
  gap: "1rem",
};

const ticketCardStyle = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  padding: "1.1rem",
  boxShadow: "0 1px 4px rgba(15, 23, 42, 0.04)",
};

const statCardStyle = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 6,
  padding: "1rem",
  display: "flex",
  flexDirection: "column",
  gap: "0.25rem",
};

const statLabelStyle = {
  fontSize: "0.8rem",
  color: "#64748b",
  fontWeight: 600,
};

const statValueStyle = {
  fontSize: "1.4rem",
  color: "#0f172a",
};