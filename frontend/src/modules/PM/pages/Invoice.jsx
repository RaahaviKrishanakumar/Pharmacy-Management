import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

const STYLES = `
  body{ background:#f0faf4; }
  .mp-card { background:#fff; border:1px solid #e0ede5; border-radius:16px; box-shadow:0 2px 10px rgba(45,106,79,0.06); }
  .mp-btn { border:none; border-radius:12px; padding:12px 14px; font-weight:900; cursor:pointer; transition:.2s; display:inline-flex; gap:8px; align-items:center; justify-content:center; }
  .mp-btn.primary { background:#2d6a4f; color:#fff; box-shadow:0 8px 20px rgba(45,106,79,.18); }
  .mp-btn.primary:hover { background:#1b4332; transform:translateY(-1px); }
  .mp-btn.ghost { background:#eef8f1; color:#1b4332; border:1px solid #cfe6d7; }
  .mp-btn.ghost:hover { background:#e4f3ea; }
  .mp-table { width:100%; border-collapse:separate; border-spacing:0; }
  .mp-table th { text-align:left; font-size:12px; letter-spacing:.12em; text-transform:uppercase; color:#6b7c7a; padding:12px 14px; border-bottom:1px solid #edf3ef; }
  .mp-table td { padding:14px; border-bottom:1px solid #f1f5f2; vertical-align:middle; }
  .mp-pill { font-size:12px; font-weight:900; padding:6px 10px; border-radius:999px; background:#e7f8ee; color:#166534; border:1px solid #bbf7d0; }
  @media print {
    body { background:#fff; }
    .no-print { display:none !important; }
    .print-wrap { margin:0 !important; padding:0 !important; }
    .mp-card { box-shadow:none !important; border:none !important; }
  }
`;

function moneyLKR(n) {
  const val = Number(n || 0);
  return `LKR ${val.toFixed(2)}`;
}

export default function Invoice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sale, setSale] = useState(null);

  useEffect(() => {
    api.get(`/sales/${id}`)
      .then((res) => setSale(res.data))
      .catch(() => setSale(null));
  }, [id]);

  const subtotal = useMemo(() => {
    if (!sale?.medicines) return 0;
    return sale.medicines.reduce((sum, m) => sum + Number(m.price || 0) * Number(m.quantity || 0), 0);
  }, [sale]);

  const total = useMemo(() => Number(sale?.total || subtotal), [sale, subtotal]);

  if (!sale) return <div style={{ padding: 24 }}>Loading invoice...</div>;

  const invoiceNo = sale.billNumber || `INV-${sale._id.slice(-6)}`;
  const issueDate = new Date(sale.date || Date.now());

  return (
    <div className="print-wrap" style={{ padding: "22px 26px", background: "#f0faf4", minHeight: "100vh" }}>
      <style>{STYLES}</style>

      {/* Top controls */}
      <div className="no-print" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <div style={{ color: "#6b7c7a", fontWeight: 900, letterSpacing: ".12em", textTransform: "uppercase", fontSize: 12 }}>
            Home / Billing / {invoiceNo}
          </div>
          <div style={{ fontSize: 30, fontWeight: 900, color: "#0f172a", marginTop: 6 }}>
            Invoice Preview
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="mp-btn ghost" onClick={() => navigate("/sales")}>← Back</button>
          <button className="mp-btn primary" onClick={() => window.print()}>🖨 Print Invoice</button>
          <button className="mp-btn ghost" onClick={() => window.print()}>⬇ Download PDF</button>
        </div>
      </div>

      {/* Invoice card */}
      <div className="mp-card" style={{ maxWidth: 920, margin: "0 auto", overflow: "hidden" }}>
        <div style={{ height: 4, background: "linear-gradient(90deg, #1b4332, #2d6a4f, #40916c)" }} />

        <div style={{ padding: 22 }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", gap: 14, alignItems: "flex-start" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: "#eef8f1", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, color: "#2d6a4f" }}>
                  🏥
                </div>
                <div>
                  <div style={{ fontWeight: 900, fontSize: 18, color: "#0f172a" }}>MEDIPREDICT PRO</div>
                  <div style={{ color: "#6b7c7a", fontSize: 12 }}>AI-Powered Pharmacy Solutions</div>
                </div>
              </div>

              <div style={{ marginTop: 10, color: "#6b7c7a", fontSize: 13, lineHeight: 1.5 }}>
                No. 45, Galle Road, Colombo, Sri Lanka<br />
                support@medipredict.lk
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div className="mp-pill" style={{ display: "inline-block" }}>PAID SUCCESSFULLY</div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "#0f172a", marginTop: 8 }}>INVOICE</div>
              <div style={{ color: "#6b7c7a", fontSize: 13, marginTop: 6 }}>
                Invoice Number: <b style={{ color: "#0f172a" }}>{invoiceNo}</b><br />
                Issued Date: <b style={{ color: "#0f172a" }}>{issueDate.toLocaleDateString()}</b>
              </div>
            </div>
          </div>

          {/* Bill to */}
          <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ padding: 16, borderRadius: 14, border: "1px solid #edf3ef", background: "#fbfdfc" }}>
              <div style={{ color: "#2d6a4f", fontWeight: 900, letterSpacing: ".12em", textTransform: "uppercase", fontSize: 12 }}>
                Billed To
              </div>
              <div style={{ marginTop: 8, fontWeight: 900, fontSize: 16, color: "#0f172a" }}>
                {sale.customerName || "Customer"}
              </div>
              <div style={{ marginTop: 6, color: "#6b7c7a", fontSize: 13 }}>
                Payment: Cash (LKR)
              </div>
            </div>

            <div style={{ padding: 16, borderRadius: 14, border: "1px solid #edf3ef", background: "#fbfdfc" }}>
              <div style={{ color: "#2d6a4f", fontWeight: 900, letterSpacing: ".12em", textTransform: "uppercase", fontSize: 12 }}>
                Staff Details
              </div>
              <div style={{ marginTop: 8, color: "#6b7c7a", fontSize: 13 }}>
                Sold By: <b style={{ color: "#0f172a" }}>{sale.soldBy || "Staff"}</b><br />
                Transaction ID: <b style={{ color: "#0f172a" }}>{sale._id}</b>
              </div>
            </div>
          </div>

          {/* Items */}
          <div style={{ marginTop: 16, border: "1px solid #edf3ef", borderRadius: 14, overflow: "hidden" }}>
            <table className="mp-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th style={{ width: 100 }}>Qty</th>
                  <th style={{ width: 160 }}>Unit Price</th>
                  <th style={{ width: 160 }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {(sale.medicines || []).map((m, idx) => {
                  const amt = Number(m.price || 0) * Number(m.quantity || 0);
                  return (
                    <tr key={idx}>
                      <td style={{ fontWeight: 500, color: "#0f172a" }}>{m.name}</td>
                      <td style={{ fontWeight: 500 }}>{m.quantity}</td>
                      <td style={{ fontWeight: 500 }}>{moneyLKR(m.price)}</td>
                      <td style={{ fontWeight: 500 }}>{moneyLKR(amt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Notes + totals */}
          <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1.2fr .8fr", gap: 14 }}>
            <div style={{ padding: 16, borderRadius: 14, border: "1px solid #edf3ef", background: "#fbfdfc" }}>
              <div style={{ color: "#2d6a4f", fontWeight: 900, letterSpacing: ".12em", textTransform: "uppercase", fontSize: 12 }}>
                Pharmacist Notes
              </div>
              <div style={{ marginTop: 10, color: "#6b7c7a", fontSize: 13, lineHeight: 1.6 }}>
                “Take medicines as prescribed. Store in a cool, dry place away from sunlight.”
              </div>
            </div>

            <div style={{ padding: 16, borderRadius: 14, border: "1px solid #edf3ef", background: "#fbfdfc" }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "#000000", fontWeight: 700 }}>
                <span>Subtotal</span>
                <span>{moneyLKR(subtotal)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", color: "#000000", fontWeight: 700, marginTop: 10 }}>
                <span>Tax / Levy</span>
                <span>{moneyLKR(0)}</span>
              </div>
              <div style={{ borderTop: "1px dashed #d4e6da", marginTop: 14, paddingTop: 14, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: 18, fontWeight: 600, color: "#0f172a" }}>Grand Total</span>
                <span style={{ fontSize: 24, fontWeight: 600, color: "#2d6a4f" }}>{moneyLKR(total)}</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 14, color: "#94a3a2", fontSize: 12, textAlign: "center" }}>
            Computer-generated invoice. Digital authentication valid without physical signature.
          </div>
        </div>
      </div>
    </div>
  );
}