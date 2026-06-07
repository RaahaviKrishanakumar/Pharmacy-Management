import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Lato:wght@300;400;700;900&display=swap');

  * { box-sizing: border-box; }
  body { background:#f0faf4; margin:0; }

  /* Global typography */
  .mp-root { font-family:'Lato', sans-serif; color:#0f172a; }
  .mp-title { font-family:'Playfair Display', serif; letter-spacing:.2px; }
  .mp-subtle { color:#6b7c7a; }

  .mp-card {
    background:#fff;
    border:1px solid #e0ede5;
    border-radius:16px;
    box-shadow:0 2px 10px rgba(45,106,79,0.06);
  }

  .mp-input {
    width:100%;
    padding:12px 14px;
    border-radius:12px;
    border:1.5px solid #d4e6da;
    background:#fafcfa;
    outline:none;
    transition:all .2s;
    font-family:'Lato', sans-serif;
    font-size:14px;
  }
  .mp-input::placeholder { color:#94a3a2; font-weight:300; }
  .mp-input:focus { border-color:#2d6a4f; box-shadow:0 0 0 3px rgba(45,106,79,.12); }

  .mp-btn {
    border:none;
    border-radius:12px;
    padding:12px 14px;
    font-weight:800;
    cursor:pointer;
    transition:all .2s;
    display:inline-flex;
    align-items:center;
    justify-content:center;
    gap:8px;
    font-family:'Lato', sans-serif;
  }
  .mp-btn.primary { background:#2d6a4f; color:#fff; box-shadow:0 8px 20px rgba(45,106,79,.18); }
  .mp-btn.primary:hover { background:#1b4332; transform:translateY(-1px); }
  .mp-btn.ghost { background:#eef8f1; color:#1b4332; border:1px solid #cfe6d7; }
  .mp-btn.ghost:hover { background:#e4f3ea; }

  .mp-badge {
    font-size:12px;
    font-weight:800;
    padding:6px 10px;
    border-radius:999px;
    border:1px solid #cfe6d7;
    background:#eef8f1;
    color:#1b4332;
  }

  .mp-pill { font-size:12px; font-weight:800; padding:6px 10px; border-radius:999px; }
  .mp-pill.ok { background:#e7f8ee; color:#166534; border:1px solid #bbf7d0; }
  .mp-pill.low { background:#fff7ed; color:#9a3412; border:1px solid #fed7aa; }
  .mp-pill.out { background:#fff1f2; color:#9f1239; border:1px solid #fecdd3; }

  .mp-table { width:100%; border-collapse:separate; border-spacing:0; }
  .mp-table th {
    text-align:left;
    font-size:12px;
    letter-spacing:.12em;
    text-transform:uppercase;
    color:#6b7c7a;
    padding:12px 14px;
    border-bottom:1px solid #edf3ef;
    font-family:'Lato', sans-serif;
  }
  .mp-table td {
    padding:14px;
    border-bottom:1px solid #f1f5f2;
    vertical-align:middle;
    font-family:'Lato', sans-serif;
  }
  .mp-row:hover { background:#fbfdfc; }

  .mp-qty {
    display:flex;
    align-items:center;
    gap:10px;
    padding:6px 10px;
    border:1px solid #d4e6da;
    border-radius:12px;
    background:#fafcfa;
  }
  .mp-qty button {
    width:30px;
    height:30px;
    border-radius:10px;
    border:1px solid #d4e6da;
    background:#fff;
    cursor:pointer;
    font-weight:900;
    color:#1b4332;
    font-family:'Lato', sans-serif;
  }
  .mp-qty button:hover { background:#eef8f1; }

  .mp-toast {
    position:fixed;
    left:22px;
    bottom:22px;
    z-index:999;
    background:#0f172a;
    color:#e2e8f0;
    padding:14px 16px;
    border-radius:14px;
    box-shadow:0 14px 40px rgba(0,0,0,.18);
    display:flex;
    gap:10px;
    align-items:flex-start;
    min-width:320px;
    max-width:440px;
    font-family:'Lato', sans-serif;
  }
`;

function moneyLKR(n) {
  const val = Number(n || 0);
  return `LKR ${val.toFixed(2)}`;
}

function stockPill(stock) {
  if (stock <= 0) return <span className="mp-pill out">Out</span>;
  if (stock <= 20) return <span className="mp-pill low">Low</span>;
  return <span className="mp-pill ok">In Stock</span>;
}

export default function Billing() {
  const navigate = useNavigate();

  const [meds, setMeds] = useState([]);
  const [query, setQuery] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [toast, setToast] = useState(null);
  const [cart, setCart] = useState([]);
  const [serviceFee, setServiceFee] = useState(0);

  useEffect(() => {
    api
      .get("/medicines")
      .then((res) => setMeds(Array.isArray(res.data) ? res.data : []))
      .catch(() => setMeds([]));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return meds;
    return meds.filter((m) => {
      const name = String(m.name || "").toLowerCase();
      const cat = String(m.category || "").toLowerCase();
      const supplier = String(m.supplier || "").toLowerCase();
      return name.includes(q) || cat.includes(q) || supplier.includes(q);
    });
  }, [meds, query]);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.quantity, 0), [cart]);
  const grandTotal = useMemo(() => subtotal + Number(serviceFee || 0), [subtotal, serviceFee]);

  const addToCart = (m) => {
    if ((m.stock ?? 0) <= 0) {
      setToast({ type: "error", msg: "Out of stock item cannot be added." });
      return;
    }

    setCart((prev) => {
      const found = prev.find((x) => x.medicineId === m._id);
      if (found) {
        if (found.quantity + 1 > (m.stock ?? 0)) {
          setToast({ type: "error", msg: "Quantity exceeds available stock." });
          return prev;
        }
        return prev.map((x) => (x.medicineId === m._id ? { ...x, quantity: x.quantity + 1 } : x));
      }

      return [
        ...prev,
        { medicineId: m._id, name: m.name, price: Number(m.price || 0), quantity: 1 },
      ];
    });
  };

  const decQty = (medicineId) => {
    setCart((prev) =>
      prev
        .map((x) => (x.medicineId === medicineId ? { ...x, quantity: x.quantity - 1 } : x))
        .filter((x) => x.quantity > 0)
    );
  };

  const incQty = (medicineId) => {
    const med = meds.find((m) => m._id === medicineId);
    setCart((prev) =>
      prev.map((x) => {
        if (x.medicineId !== medicineId) return x;
        const maxStock = med?.stock ?? 999999;
        if (x.quantity + 1 > maxStock) {
          setToast({ type: "error", msg: "Quantity exceeds available stock." });
          return x;
        }
        return { ...x, quantity: x.quantity + 1 };
      })
    );
  };

  const removeItem = (medicineId) => setCart((prev) => prev.filter((x) => x.medicineId !== medicineId));
  const clearCart = () => setCart([]);

  const generateBill = async () => {
    if (!customerName.trim()) {
      setToast({ type: "error", msg: "Please enter customer name." });
      return;
    }
    if (cart.length === 0) {
      setToast({ type: "error", msg: "Cart is empty. Add medicines first." });
      return;
    }

    try {
      const payload = {
        billNumber: `MP-${Date.now()}`,
        customerName: customerName.trim(),
        medicines: cart,
        total: grandTotal,
        soldBy: "Staff",
      };

      const res = await api.post("/sales/create", payload);

      const saleId = res?.data?.sale?._id;
      setToast({ type: "success", msg: "Sale recorded successfully. Inventory updated." });
      setCart([]);
      setCustomerName("");
      setServiceFee(0);

      if (saleId) navigate(`/invoice/${saleId}`);
    } catch (e) {
      setToast({ type: "error", msg: e?.response?.data?.message || "Failed to create bill." });
    }
  };

  const printReceipt = () => window.print();

  return (
    <div className="mp-root" style={{ padding: "22px 26px", background: "#f0faf4", minHeight: "100vh" }}>
      <style>{STYLES}</style>

      {/* Top bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <div className="mp-title" style={{ fontSize: 30, fontWeight: 900, color: "#0f172a" }}>
            Smart Billing <span style={{ color: "#2d6a4f" }}></span>
          </div>
          <div style={{ marginTop: 6 }} className="mp-subtle">
            Pharmacy sales tailored for Sri Lankan healthcare markets.
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span className="mp-badge">{cartCount} Items</span>
          <button className="mp-btn ghost" onClick={() => navigate("/sales")}>
            📜 Transactions
          </button>
        </div>
      </div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.45fr 1fr", gap: 18 }}>
        {/* LEFT: Search + Inventory table */}
        <div className="mp-card" style={{ padding: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 12, alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 900, color: "#1b4332", marginBottom: 8 }}>Search Medicine</div>
              <input
                className="mp-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicine name (e.g., Panadol, Amox)..."
              />
            </div>

            <div>
              <div style={{ fontWeight: 900, color: "#1b4332", marginBottom: 8 }}>Customer</div>
              <input
                className="mp-input"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer name"
              />
            </div>
          </div>

          <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="mp-title" style={{ fontWeight: 800, color: "#0f172a", fontSize: 18 }}>
              Medicine Inventory
            </div>
            <div className="mp-subtle" style={{ fontSize: 13 }}>
              Showing {filtered.length} result(s)
            </div>
          </div>

          <div style={{ marginTop: 10, border: "1px solid #edf3ef", borderRadius: 14, overflow: "hidden" }}>
            <table className="mp-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Unit Price</th>
                  <th>Stock</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((m) => (
                  <tr key={m._id} className="mp-row">
                    <td>
                      <div style={{ fontWeight: 900, color: "#0f172a" }}>{m.name}</div>
                      <div style={{ fontSize: 12, color: "#6b7c7a" }}>
                        {m.category ? `${m.category}` : "Medicine"} {m.supplier ? `• ${m.supplier}` : ""}
                      </div>
                    </td>

                    <td style={{ fontWeight: 900 }}>{moneyLKR(Number(m.price || 0))}</td>

                    <td>
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        {stockPill(Number(m.stock || 0))}
                        <span style={{ color: "#6b7c7a", fontWeight: 800, fontSize: 13 }}>
                          {Number(m.stock || 0)} units
                        </span>
                      </div>
                    </td>

                    <td style={{ textAlign: "right" }}>
                      <button className="mp-btn primary" style={{ padding: "10px 14px" }} onClick={() => addToCart(m)}>
                        ➕ Add
                      </button>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ padding: 18, color: "#6b7c7a" }}>
                      No medicines found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT: Cart */}
        <div className="mp-card" style={{ padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="mp-title" style={{ fontSize: 18, fontWeight: 900, color: "#0f172a" }}>
              🛒 Billing Cart
            </div>
            <span className="mp-badge">{cart.length} Items</span>
          </div>

          <div style={{ marginTop: 12, borderTop: "1px solid #edf3ef" }} />

          {/* Cart items */}
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 10, minHeight: 240 }}>
            {cart.length === 0 && (
              <div style={{ color: "#6b7c7a", padding: "14px 6px" }}>
                Cart is empty. Add medicines from inventory.
              </div>
            )}

            {cart.map((item) => {
              const lineTotal = item.price * item.quantity;
              return (
                <div
                  key={item.medicineId}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 140px 120px 32px",
                    gap: 10,
                    alignItems: "center",
                    padding: 12,
                    border: "1px solid #edf3ef",
                    borderRadius: 14,
                    background: "#fbfdfc",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 900, color: "#0f172a" }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: "#6b7c7a" }}>{moneyLKR(item.price)} / unit</div>
                  </div>

                  <div className="mp-qty">
                    <button onClick={() => decQty(item.medicineId)}>-</button>
                    <div style={{ fontWeight: 900 }}>{item.quantity}</div>
                    <button onClick={() => incQty(item.medicineId)}>+</button>
                  </div>

                  <div style={{ textAlign: "right", fontWeight: 900 }}>{moneyLKR(lineTotal)}</div>

                  <button
                    onClick={() => removeItem(item.medicineId)}
                    title="Remove"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      border: "1px solid #fecaca",
                      background: "#fff5f5",
                      cursor: "pointer",
                      color: "#e51010",
                      fontWeight: 500,
                      fontFamily: "'Lato', sans-serif",
                    }}
                  >
                    🗑
                  </button>
                </div>
              );
            })}
          </div>

          {/* Totals */}
          <div style={{ marginTop: 12, borderTop: "1px solid #edf3ef", paddingTop: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", color: "#6b7c7a", fontWeight: 800 }}>
              <div>Subtotal</div>
              <div>{moneyLKR(subtotal)}</div>
            </div>

            <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ color: "#6b7c7a", fontWeight: 800 }}>Service Fee</div>
              <input
                className="mp-input"
                value={serviceFee}
                onChange={(e) => setServiceFee(Number(e.target.value || 0))}
                type="number"
                min="0"
                style={{ width: 160, textAlign: "right" }}
              />
            </div>

            <div
              style={{
                marginTop: 14,
                borderTop: "1px dashed #d4e6da",
                paddingTop: 14,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <div className="mp-title" style={{ fontSize: 18, fontWeight: 900, color: "#0f172a" }}>
                Grand Total
              </div>
              <div className="mp-title" style={{ fontSize: 28, fontWeight: 900, color: "#2d6a4f" }}>
                {moneyLKR(grandTotal)}
              </div>
            </div>

            <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
              <button className="mp-btn primary" onClick={generateBill}>
                🧾 Generate Bill
              </button>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button className="mp-btn ghost" onClick={printReceipt}>
                  🖨 Print Receipt
                </button>
                <button className="mp-btn ghost" onClick={clearCart}>
                  🧹 Clear Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="mp-toast">
          <div style={{ fontSize: 18 }}>{toast.type === "success" ? "✅" : "⚠️"}</div>
          <div>
            <div style={{ fontWeight: 900, marginBottom: 4 }}>
              {toast.type === "success" ? "Success" : "Attention"}
            </div>
            <div style={{ opacity: 0.9, fontSize: 13 }}>{toast.msg}</div>
          </div>
          <button
            onClick={() => setToast(null)}
            style={{
              marginLeft: "auto",
              border: "none",
              background: "transparent",
              color: "#cbd5e1",
              cursor: "pointer",
              fontSize: 18,
              fontFamily: "'Lato', sans-serif",
            }}
            title="Close"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}