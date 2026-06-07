import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&family=Inter:wght@400;500;600;700&display=swap');

  *{ box-sizing:border-box; font-family:'Inter', sans-serif; }
  body{ background:#f0faf4; margin:0; }

  .mp-title { font-family:'Poppins', sans-serif; }
  .mp-card { background:#fff; border:1px solid #e0ede5; border-radius:16px; box-shadow:0 2px 10px rgba(45,106,79,0.06); }

  .mp-input {
    width:100%;
    padding:12px 14px;
    border-radius:12px;
    border:1.5px solid #d4e6da;
    background:#fafcfa;
    outline:none;
    transition:all .2s;
    font-size:14px;
  }
  .mp-input:focus { border-color:#2d6a4f; box-shadow:0 0 0 3px rgba(45,106,79,.12); }

  .mp-btn {
    border:none;
    border-radius:12px;
    padding:10px 12px;
    font-weight:800;
    cursor:pointer;
    transition:.2s;
    display:inline-flex;
    gap:8px;
    align-items:center;
    justify-content:center;
    font-family:'Poppins', sans-serif;
    white-space:nowrap;
  }
  .mp-btn.primary { background:#2d6a4f; color:#fff; box-shadow:0 8px 20px rgba(45,106,79,.18); }
  .mp-btn.primary:hover { background:#1b4332; transform:translateY(-1px); }

  .mp-btn.ghost { background:#eef8f1; color:#1b4332; border:1px solid #cfe6d7; }
  .mp-btn.ghost:hover { background:#e4f3ea; }

  .mp-btn.danger { background:#fff5f5; color:#ef4444; border:1px solid #fecaca; }
  .mp-btn.danger:hover { background:#fee2e2; transform:translateY(-1px); }

  .mp-btn.small { padding:8px 10px; border-radius:10px; font-weight:800; }

  .mp-table { width:100%; border-collapse:separate; border-spacing:0; }
  .mp-table th {
    text-align:left;
    font-size:12px;
    letter-spacing:.12em;
    text-transform:uppercase;
    color:#6b7c7a;
    padding:12px 14px;
    border-bottom:1px solid #0ced66;
    font-family:'Poppins', sans-serif;
  }
  .mp-table td { padding:14px; border-bottom:1px solid #f1f5f2; vertical-align:middle; font-weight:500; }
  .mp-row:hover{ background:#fbfdfc; }

  .mp-pill {
    font-size:12px;
    font-weight:800;
    padding:6px 10px;
    border-radius:999px;
    border:1px solid #cfe6d7;
    background:#eef8f1;
    color:#1b4332;
    font-family:'Poppins', sans-serif;
  }

  a { color:#2d6a4f; font-weight:800; text-decoration:none; font-family:'Poppins', sans-serif; }
  a:hover{ text-decoration:underline; }

  /* Modal */
  .mp-modal-backdrop{
    position:fixed; inset:0; background:rgba(15,23,42,.45);
    display:flex; align-items:center; justify-content:center; z-index:9999;
    padding:18px;
  }
  .mp-modal{
    width:min(980px, 100%);
    background:#fff; border:1px solid #e0ede5; border-radius:18px;
    box-shadow:0 24px 60px rgba(0,0,0,.18);
    overflow:hidden;
  }
  .mp-modal-head{
    padding:16px 18px; border-bottom:1px solid #edf3ef;
    display:flex; align-items:flex-start; justify-content:space-between; gap:10px;
    background:linear-gradient(180deg,#fbfdfc,#ffffff);
  }
  .mp-modal-body{ padding:16px 18px; }
  .mp-modal-foot{
    padding:16px 18px; border-top:1px solid #edf3ef;
    display:flex; justify-content:flex-end; gap:8px;
    background:linear-gradient(0deg,#fbfdfc,#ffffff);
  }
  .mp-grid2{ display:grid; grid-template-columns: 1.2fr .8fr; gap:14px; }
  .mp-chip{
    display:inline-flex; align-items:center; gap:8px;
    padding:8px 10px; border:1px solid #cfe6d7; background:#eef8f1;
    border-radius:999px; font-weight:800; color:#1b4332;
    font-family:'Poppins', sans-serif; font-size:12px;
  }
  .mp-line{
    display:grid; grid-template-columns: 1.2fr 120px 140px 40px;
    gap:10px; align-items:center;
    padding:12px; border:1px solid #edf3ef; border-radius:14px;
    background:#fbfdfc;
  }
  .mp-line-name{ font-weight:900; color:#0f172a; }
  .mp-muted{ color:#6b7c7a; font-weight:600; font-size:12px; }
  .mp-right{ text-align:right; }
  .mp-hint{ font-size:13px; color:#6b7c7a; margin-top:6px; }
`;

function moneyLKR(n) {
  const val = Number(n || 0);
  return `LKR ${val.toFixed(2)}`;
}

function toCSV(rows) {
  const esc = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const header = ["BillNumber", "CustomerName", "Items", "Total", "SoldBy", "Date"]
    .map(esc)
    .join(",");

  const body = rows.map((s) => {
    const items = (s.medicines || []).map((m) => `${m.name} x${m.quantity}`).join(" | ");
    return [
      s.billNumber,
      s.customerName,
      items,
      s.total,
      s.soldBy,
      new Date(s.date).toLocaleString(),
    ].map(esc).join(",");
  });

  return [header, ...body].join("\n");
}

export default function SalesHistory() {
  const navigate = useNavigate();

  const [sales, setSales] = useState([]);
  const [q, setQ] = useState("");

  // for edit modal
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editSaleId, setEditSaleId] = useState(null);
  const [editBillNumber, setEditBillNumber] = useState("");
  const [editCustomerName, setEditCustomerName] = useState("");
  const [editItems, setEditItems] = useState([]); // [{medicineId,name,price,quantity}]
  const [allMeds, setAllMeds] = useState([]);
  const [addQuery, setAddQuery] = useState("");

  const loadSales = async () => {
    try {
      const res = await api.get("/sales");
      setSales(Array.isArray(res.data) ? res.data : []);
    } catch {
      setSales([]);
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return sales;
    return sales.filter((s) => {
      const bill = String(s.billNumber || "").toLowerCase();
      const cust = String(s.customerName || "").toLowerCase();
      return bill.includes(query) || cust.includes(query);
    });
  }, [sales, q]);

  const exportCSV = () => {
    const csv = toCSV(filtered);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalRevenue = useMemo(
    () => filtered.reduce((sum, s) => sum + Number(s.total || 0), 0),
    [filtered]
  );

  const avgTicket = useMemo(
    () => (filtered.length ? totalRevenue / filtered.length : 0),
    [filtered.length, totalRevenue]
  );

  const openEdit = async (sale) => {
    setEditSaleId(sale._id);
    setEditBillNumber(sale.billNumber || "");
    setEditCustomerName(sale.customerName || "");
    setEditItems(
      (sale.medicines || []).map((m) => ({
        medicineId: m.medicineId?._id || m.medicineId || "", // supports populated or plain id
        name: m.name,
        price: Number(m.price || 0),
        quantity: Number(m.quantity || 1),
      }))
    );

    // Load medicines list (for adding items)
    try {
      const res = await api.get("/medicines");
      setAllMeds(Array.isArray(res.data) ? res.data : []);
    } catch {
      setAllMeds([]);
    }

    setAddQuery("");
    setIsEditing(true);
  };

  const closeEdit = () => {
    if (saving) return;
    setIsEditing(false);
    setEditSaleId(null);
    setEditBillNumber("");
    setEditCustomerName("");
    setEditItems([]);
    setAllMeds([]);
    setAddQuery("");
  };

  const removeLine = (medicineId) => {
    setEditItems((prev) => prev.filter((x) => x.medicineId !== medicineId));
  };

  const setQty = (medicineId, qty) => {
    const q = Number(qty);
    if (Number.isNaN(q) || q < 1) return;
    setEditItems((prev) =>
      prev.map((x) => (x.medicineId === medicineId ? { ...x, quantity: q } : x))
    );
  };

  const setPrice = (medicineId, price) => {
    const p = Number(price);
    if (Number.isNaN(p) || p < 0) return;
    setEditItems((prev) =>
      prev.map((x) => (x.medicineId === medicineId ? { ...x, price: p } : x))
    );
  };

  const addMedToEdit = (m) => {
    setEditItems((prev) => {
      const found = prev.find((x) => x.medicineId === m._id);
      if (found) {
        return prev.map((x) =>
          x.medicineId === m._id ? { ...x, quantity: x.quantity + 1 } : x
        );
      }
      return [...prev, { medicineId: m._id, name: m.name, price: Number(m.price || 0), quantity: 1 }];
    });
  };

  const editSubtotal = useMemo(
    () => editItems.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.quantity || 0), 0),
    [editItems]
  );

  const saveEdit = async () => {
    if (!editSaleId) return;
    if (!editCustomerName.trim()) {
      alert("Customer name is required");
      return;
    }
    if (editItems.length === 0) {
      alert("At least one item is required");
      return;
    }

    setSaving(true);
    try {
      // Backend will re-calc total anyway; still send total here if you want.
      await api.put(`/sales/${editSaleId}`, {
        customerName: editCustomerName.trim(),
        medicines: editItems.map((x) => ({
          medicineId: x.medicineId,
          name: x.name,
          price: Number(x.price || 0),
          quantity: Number(x.quantity || 1),
        })),
      });

      await loadSales();
      closeEdit();
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to update transaction");
    } finally {
      setSaving(false);
    }
  };

  const deleteSale = async (saleId, billNumber) => {
    const ok = window.confirm(`Delete transaction ${billNumber || saleId}? This will restore stock.`);
    if (!ok) return;

    try {
      await api.delete(`/sales/${saleId}`);
      await loadSales();
    } catch (e) {
      alert(e?.response?.data?.message || "Failed to delete transaction");
    }
  };

  const addFiltered = useMemo(() => {
    const q = addQuery.trim().toLowerCase();
    if (!q) return allMeds.slice(0, 8);
    return allMeds
      .filter((m) => String(m.name || "").toLowerCase().includes(q))
      .slice(0, 8);
  }, [addQuery, allMeds]);

  return (
    <div style={{ padding: "22px 26px", background: "#f0faf4", minHeight: "100vh" }}>
      <style>{STYLES}</style>

      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14 }}>
        <div>
          <div className="mp-title" style={{ fontSize: 32, fontWeight: 800, color: "#0f172a" }}>
            Transaction History <span style={{ color: "#2d6a4f" }}></span>
          </div>
          <div style={{ marginTop: 6, color: "#6b7c7a", fontSize: 14 }}>
            Real-time monitoring of pharmacy sales.
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="mp-btn ghost" onClick={exportCSV}>
            ⬇ Export CSV
          </button>
          <button className="mp-btn primary" onClick={() => navigate("/billing")}>
            ➕ New Transaction
          </button>
        </div>
      </div>

      {/* SEARCH */}
      <div className="mp-card" style={{ padding: 14 }}>
        <div style={{ fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", fontWeight: 800, color: "#6b7c7a", marginBottom: 8 }}>
          Search Bill/Customer
        </div>
        <input
          className="mp-input"
          placeholder="e.g. PHARM-1772358896681 or Hari"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <div className="mp-card" style={{ marginTop: 14, overflow: "hidden" }}>
        <table className="mp-table">
          <thead>
            <tr>
              <th>Bill ID</th>
              <th>Date & Time</th>
              <th>Items Summary</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((s) => {
              const summary = (s.medicines || [])
                .slice(0, 2)
                .map((m) => `${m.name} x${m.quantity}`)
                .join(", ");
              const more = (s.medicines || []).length > 2 ? ` +${(s.medicines || []).length - 2} more` : "";

              return (
                <tr key={s._id} className="mp-row">
                  <td>
                    <Link to={`/invoice/${s._id}`}>{s.billNumber || s._id.slice(-6)}</Link>
                  </td>
                  <td style={{ color: "#0f172a", fontWeight: 600 }}>
                    {new Date(s.date).toLocaleString()}
                  </td>
                  <td style={{ color: "#6b7c7a", fontWeight: 600 }}>
                    {summary}{more}
                  </td>
                  <td style={{ fontWeight: 700 }}>{moneyLKR(s.total)}</td>
                  <td><span className="mp-pill">Paid</span></td>

                  {/* ✅ CHANGED: Actions now has View + Edit + Delete */}
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                      <Link to={`/invoice/${s._id}`}>View Details →</Link>
                      <button className="mp-btn ghost small" onClick={() => openEdit(s)}> Edit</button>
                      <button className="mp-btn danger small" onClick={() => deleteSale(s._id, s.billNumber)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: 18, color: "#6b7c7a" }}>
                  No sales found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* STATS */}
      <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {[
          { title: "Revenue", val: moneyLKR(totalRevenue), icon: "📈" },
          { title: "Success Rate", val: "99.2%", icon: "✅" },
          { title: "Pending Bills", val: "0", icon: "⏳" },
          { title: "Avg. Ticket", val: moneyLKR(avgTicket), icon: "🧾" },
        ].map((c) => (
          <div key={c.title} className="mp-card" style={{ padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 42, height: 42, borderRadius: 14, background: "#eef8f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                {c.icon}
              </div>
              <div>
                <div style={{ color: "#6b7c7a", fontWeight: 800, fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase" }}>
                  {c.title}
                </div>
                <div className="mp-title" style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", marginTop: 4 }}>
                  {c.val}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ✅ Edit Modal */}
      {isEditing && (
        <div className="mp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeEdit()}>
          <div className="mp-modal">
            <div className="mp-modal-head">
              <div>
                <div className="mp-title" style={{ fontSize: 30, fontWeight: 600, color: "#0f172a" }}>
                  Edit Transaction
                </div>
                <div className="mp-hint">
                  Bill: <b>{editBillNumber || "—"}</b> • Subtotal: <b>{moneyLKR(editSubtotal)}</b>
                </div>
              </div>
              <button className="mp-btn ghost" onClick={closeEdit} disabled={saving}>✖ Close</button>
            </div>

            <div className="mp-modal-body">
              <div className="mp-grid2">
                {/* Left: Customer + Items */}
                <div className="mp-card" style={{ padding: 14, borderRadius: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    <div className="mp-title" style={{ fontWeight: 600, color: "#0f172a" }}>Customer</div>
                    <span className="mp-chip">Editable</span>
                  </div>

                  <div style={{ marginTop: 10 }}>
                    <input
                      className="mp-input"
                      placeholder="Customer name"
                      value={editCustomerName}
                      onChange={(e) => setEditCustomerName(e.target.value)}
                    />
                  </div>

                  <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div className="mp-title" style={{ fontWeight: 800, color: "#0f172a" }}>Items</div>
                    <span className="mp-chip">{editItems.length} item(s)</span>
                  </div>

                  <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 10 }}>
                    {editItems.map((it) => (
                      <div className="mp-line" key={it.medicineId}>
                        <div>
                          <div className="mp-line-name">{it.name}</div>
                          <div className="mp-muted">ID: {String(it.medicineId).slice(-8)}</div>
                        </div>

                        <div>
                          <div className="mp-muted">Qty</div>
                          <input
                            className="mp-input"
                            type="number"
                            min="1"
                            value={it.quantity}
                            onChange={(e) => setQty(it.medicineId, e.target.value)}
                            style={{ padding: "10px 12px" }}
                          />
                        </div>

                        <div>
                          <div className="mp-muted">Price</div>
                          <input
                            className="mp-input"
                            type="number"
                            min="0"
                            step="0.01"
                            value={it.price}
                            onChange={(e) => setPrice(it.medicineId, e.target.value)}
                            style={{ padding: "10px 12px" }}
                          />
                        </div>

                        <button
                          className="mp-btn danger small"
                          onClick={() => removeLine(it.medicineId)}
                          title="Remove item"
                        >
                          🗑
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Add item */}
                <div className="mp-card" style={{ padding: 14, borderRadius: 16 }}>
                  <div className="mp-title" style={{ fontWeight: 800, color: "#0f172a" }}>Add Item</div>
                  <div className="mp-hint">Search medicines and add to this transaction.</div>

                  <div style={{ marginTop: 10 }}>
                    <input
                      className="mp-input"
                      placeholder="Search medicine name..."
                      value={addQuery}
                      onChange={(e) => setAddQuery(e.target.value)}
                    />
                  </div>

                  <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                    {addFiltered.map((m) => (
                      <div key={m._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: 12, border: "1px solid #edf3ef", borderRadius: 14, background: "#fbfdfc" }}>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 900, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.name}</div>
                          <div className="mp-muted">{moneyLKR(m.price)} • Stock: {m.stock}</div>
                        </div>
                        <button className="mp-btn primary small" onClick={() => addMedToEdit(m)}>➕ Add</button>
                      </div>
                    ))}

                    {allMeds.length === 0 && (
                      <div style={{ color: "#6b7c7a", padding: 12 }}>
                        Medicines list not available.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mp-modal-foot">
              <button className="mp-btn ghost" onClick={closeEdit} disabled={saving}>Cancel</button>
              <button className="mp-btn primary" onClick={saveEdit} disabled={saving}>
                {saving ? "Saving..." : "💾 Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}