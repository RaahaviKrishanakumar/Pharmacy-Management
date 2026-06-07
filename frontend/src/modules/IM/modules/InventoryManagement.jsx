import { useState, useMemo } from "react";
import { useInventory } from "../contexts/InventoryContext";

/* ═══════════════════════════════════════════════════════════
   INVENTORY (STOCK) MANAGEMENT — BATCH-BASED MODULE
   CRUD: Create, Read, Update, Delete for Stock Batches
═══════════════════════════════════════════════════════════ */

const CAT_COLORS = {
  Analgesic: "#0d9488", Antibiotic: "#0891b2", Diabetic: "#0284c7",
  Cardiac: "#e11d48", Gastric: "#059669", Antihistamine: "#7c3aed",
  Supplement: "#4f46e5", Respiratory: "#ea580c",
};
const ALL_CATS = ["All", "Analgesic", "Antibiotic", "Diabetic", "Cardiac", "Gastric", "Antihistamine", "Supplement", "Respiratory"];

const HARDCODED_MEDS = [
  { _id: "hc_panadol", name: "Panadol 500mg", sku: "MED-001", category: "Analgesic" },
  { _id: "hc_amoxicillin", name: "Amoxicillin 250mg", sku: "MED-002", category: "Antibiotic" },
  { _id: "hc_vitaminc", name: "Vitamin C 1000mg", sku: "MED-003", category: "Supplement" },
  { _id: "hc_cetirizine", name: "Cetirizine 10mg", sku: "MED-007", category: "Antihistamine" },
  { _id: "hc_metformin", name: "Metformin 500mg", sku: "MED-005", category: "Diabetic" },
  { _id: "hc_insulin", name: "Insulin Glargine", sku: "MED-014", category: "Diabetic" }
];

/* ── Helpers ── */
const TODAY = new Date();
const daysUntil = d => Math.ceil((new Date(d) - TODAY) / 86400000);
const fmtDate = d => d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-";
const inputDate = d => d ? new Date(d).toISOString().split('T')[0] : "";

const expiryStatus = days => {
  if (days <= 0) return { label: "Expired", cls: "exp-expired", dot: "#e53935" };
  if (days <= 30) return { label: "Critical", cls: "exp-critical", dot: "#e53935" };
  if (days <= 90) return { label: "Expiring", cls: "exp-warn", dot: "#f59e0b" };
  if (days <= 180) return { label: "Watch", cls: "exp-watch", dot: "#3b82f6" };
  return { label: "Good", cls: "exp-good", dot: "#43a047" };
};

const stockStatus = item => {
  if (item.stock === 0) return { label: "Out of Stock", cls: "ss-oos", color: "#e53935" };
  if (item.stock <= item.threshold) return { label: "Low Stock", cls: "ss-low", color: "#f59e0b" };
  if (item.stock <= item.threshold * 2) return { label: "Moderate", cls: "ss-mod", color: "#3b82f6" };
  return { label: "In Stock", cls: "ss-ok", color: "#43a047" };
};

/* ── Icons ── */
const ICONS = {
  search: <><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></>,
  package: <><line x1="16.5" y1="9.4" x2="7.5" y2="4.21" /><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></>,
  alert: <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
  check: <polyline points="20 6 9 17 4 12" />,
  x: <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
  clock: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>,
  edit: <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />,
  trash: <><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /><line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" /></>,
  layers: <><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></>,
};
const Ic = ({ n, s = 16, c = "currentColor" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>
);

/* ── CSS ── (Including styles for new CRUD elements) */
const INV_CSS = `
.inv-topnav{display:flex;align-items:stretch;background:#fff;border-bottom:2px solid var(--grey);padding:0 26px;flex-shrink:0;position:sticky;top:0;z-index:20}
.inv-tab{display:flex;align-items:center;gap:8px;padding:0 20px;height:50px;font-size:13px;font-weight:700;color:var(--muted);background:none;border:none;cursor:pointer;position:relative;transition:color .15s;white-space:nowrap}
.inv-tab:hover{color:var(--navy)}
.inv-tab.on{color:var(--navy)}
.inv-tab.on::after{content:'';position:absolute;bottom:-2px;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--primary),var(--accent));border-radius:2px 2px 0 0}
.inv-badge{min-width:18px;height:18px;border-radius:100px;font-size:10px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;padding:0 5px;background:rgba(13,148,136,.1);color:var(--primary)}
.inv-tab.on .inv-badge{background:var(--primary);color:#fff}
.inv-badge.danger{background:rgba(225,29,72,0.1);color:#e11d48}
.inv-tab.on .inv-badge.danger{background:#e11d48;color:#fff}

.inv-body{padding:22px 26px;display:flex;flex-direction:column;gap:18px;overflow-y:auto;flex:1}
.inv-sumcards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.inv-scard{background:#fff;border:1.5px solid var(--grey);border-radius:16px;padding:18px 20px;position:relative;overflow:hidden;transition:box-shadow .2s}
.inv-scard:hover{box-shadow:0 6px 20px rgba(10,42,94,.1)}
.inv-scard::before{content:'';position:absolute;top:0;left:0;right:0;height:3px}
.inv-scard.c-ok::before{background:linear-gradient(90deg,#43a047,#66bb6a)}
.inv-scard.c-low::before{background:linear-gradient(90deg,#f59e0b,#fbbf24)}
.inv-scard.c-crit::before{background:linear-gradient(90deg,#e53935,#ef5350)}
.inv-scard.c-info::before{background:linear-gradient(90deg,#1565c0,#3b82f6)}
.inv-scard-ico{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;margin-bottom:14px}
.inv-scard-val{font-size:26px;font-weight:900;letter-spacing:-.04em;color:var(--navy);margin-bottom:3px;line-height:1}
.inv-scard-lbl{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--soft)}

.inv-ctrl{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.inv-search{position:relative;flex:1;min-width:200px}
.inv-search-ic{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.inv-search-inp{width:100%;padding:10px 14px 10px 38px;border:1.5px solid var(--grey);border-radius:10px;font-size:13px;font-family:'Sora',sans-serif;outline:none;transition:border-color .2s;background:#fff;color:var(--navy)}
.inv-search-inp:focus{border-color:var(--navy)}
.inv-fsel{padding:9px 14px;border:1.5px solid var(--grey);border-radius:10px;font-size:12px;font-family:'Sora',sans-serif;font-weight:600;color:var(--navy);background:#fff;outline:none;cursor:pointer;transition:border-color .2s}
.inv-fsel:focus{border-color:var(--navy)}
.inv-restock-btn{display:flex;align-items:center;gap:6px;padding:9px 16px;border-radius:10px;font-size:12px;font-weight:700;color:#fff;background:var(--primary);border:none;cursor:pointer;transition:all .2s;white-space:nowrap}
.inv-restock-btn:hover{background:var(--primary-l);transform:translateY(-1px);box-shadow:0 4px 14px rgba(13,148,136,.25)}

.inv-tcard{background:#fff;border:1.5px solid var(--grey);border-radius:16px;overflow:hidden;box-shadow:0 2px 10px rgba(10,42,94,.05)}
.inv-thdr{display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-bottom:1px solid var(--grey)}
.inv-thdr-title{font-size:14px;font-weight:800;color:var(--navy)}
.inv-thdr-cnt{font-size:11px;color:var(--muted);font-weight:600;padding:3px 10px;background:var(--light);border-radius:100px}
.inv-table{width:100%;border-collapse:collapse}
.inv-table th{padding:10px 14px;text-align:left;font-size:9px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.7px;background:var(--light);border-bottom:1px solid var(--grey)}
.inv-table td{padding:12px 14px;font-size:12px;color:var(--navy);border-bottom:1px solid var(--grey);vertical-align:middle}
.inv-table tr:hover td{background:rgba(10,42,94,.018)}

.stock-bar-track{height:7px;background:var(--grey);border-radius:4px;overflow:hidden;min-width:90px}
.stock-bar-fill{height:100%;border-radius:4px;transition:width .4s ease}
.stock-qty{font-size:14px;font-weight:900;letter-spacing:-.02em}
.cat-chip{display:inline-flex;font-size:9px;font-weight:800;padding:2px 8px;border-radius:100px;text-transform:uppercase;letter-spacing:.4px}

.tbl-act-group{display:flex;gap:5px}
.tbl-act{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:7px;cursor:pointer;transition:all .15s;border:1.5px solid var(--grey);background:#fff;color:var(--muted)}
.tbl-act:hover{border-color:var(--navy);color:var(--navy);background:rgba(10,42,94,.04)}
.tbl-act.danger:hover{border-color:var(--danger);color:var(--danger);background:var(--danger-pale)}

/* ── Modal Update ── */
.inv-toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:var(--navy);color:#fff;padding:12px 22px;border-radius:12px;font-size:13px;font-weight:700;display:flex;align-items:center;gap:9px;box-shadow:0 8px 28px rgba(15,23,42,.3);z-index:3000}
.rst-ov{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px;animation:fadeUp .18s ease both}
.rst-box{background:#fff;border-radius:18px;width:100%;max-width:500px;box-shadow:0 24px 80px rgba(15,23,42,.28);animation:pop .22s ease both;overflow:hidden}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.rst-inp, .rst-sel{width:100%;padding:10px 14px;border:1.5px solid var(--grey);border-radius:10px;font-size:13px;font-weight:600;color:var(--navy);font-family:'Sora',sans-serif;outline:none;transition:border-color .2s}
.rst-inp:focus{border-color:var(--primary)}

.exp-row{display:flex;align-items:center;background:#fff;border:1.5px solid var(--grey);border-radius:13px;overflow:hidden;margin-bottom:6px;transition:all .18s}
.exp-grid{flex:1;display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr 0.8fr 1.2fr;align-items:center;gap:10px;padding:12px 16px}
.exp-name{font-size:12px;font-weight:800;color:var(--navy)}
.exp-chip{display:inline-flex;align-items:center;gap:5px;font-size:10px;font-weight:700;padding:3px 9px;border-radius:100px}
.exp-expired {background:rgba(225,29,72,0.1);color:#e11d48}
.exp-warn    {background:rgba(234,88,12,0.1);color:#ea580c}
.exp-good    {background:rgba(16,185,129,0.1);color:#10b981}
`;

export default function InventoryManagement() {
  const [view, setView] = useState("stock");
  const { items, stocks, createStock, updateStock, deleteStock, createMedicine, refresh } = useInventory();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [toast, setToast] = useState(null);

  /* ── Modals State ── */
  const [stockModal, setStockModal] = useState({ open: false, type: 'add', data: null });
  const [form, setForm] = useState({
    medicineId: "", batchNo: "", quantity: "", expiryDate: "", purchaseDate: "", unitCost: "", supplier: "", notes: "", reason: ""
  });

  const showToast = msg => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  /* ── CRUD Actions ── */
  const handleOpenModal = (type, data = null) => {
    if (type === 'add') {
      const oneYear = new Date();
      oneYear.setFullYear(oneYear.getFullYear() + 1);
      const randBt = "BT-" + Math.floor(1000 + Math.random() * 9000);

      setForm({
        medicineId: data?._id || "",
        batchNo: randBt,
        quantity: "",
        expiryDate: inputDate(oneYear),
        purchaseDate: inputDate(new Date()),
        unitCost: data?.price ?? "",
        supplier: data?.supplier ?? "",
        notes: ""
      });
    } else if (type === 'edit') {
      const med = items.find(i => i._id === (data.medicine?._id || data.medicine));
      setForm({
        ...data,
        medicineId: med?._id || "",
        expiryDate: inputDate(data.expiryDate || new Date()),
        purchaseDate: inputDate(data.purchaseDate || new Date()),
        reason: ""
      });
    }
    setStockModal({ open: true, type, data });
  };

  const handleSubmit = async () => {
    let finalMedicineId = form.medicineId;

    // Handle hardcoded/sample medicines - Auto-create them in the DB first
    if (String(finalMedicineId).startsWith('hc_')) {
      const sample = HARDCODED_MEDS.find(m => m._id === finalMedicineId);
      if (sample) {
        const med = await createMedicine({
          name: sample.name,
          sku: sample.sku,
          category: sample.category,
          unit: "Tablets",
          stock: 0,
          price: Number(form.unitCost) || sample.price || 0,
          supplier: form.supplier || sample.supplier || "",
          expiryDate: form.expiryDate || new Date(new Date().setFullYear(new Date().getFullYear() + 1))
        });
        if (med) finalMedicineId = med._id;
        else {
          showToast("Failed to create medicine record");
          return;
        }
      }
    }

    if (stockModal.type === 'add') {
      const res = await createStock({ ...form, medicine: finalMedicineId, initialQuantity: form.quantity });
      if (res) {
        showToast(`Stock entry added for batch ${form.batchNo}`);
        setStockModal({ open: false });
      }
    } else {
      const res = await updateStock(stockModal.data._id, { ...form, medicine: finalMedicineId });
      if (res) {
        showToast(`Batch ${stockModal.data.batchNo} updated`);
        setStockModal({ open: false });
      }
    }
  };

  const handleDelete = async (id, batchNo) => {
    if (window.confirm(`Are you sure you want to remove batch ${batchNo}? This will adjust total inventory.`)) {
      await deleteStock(id);
      showToast(`Batch ${batchNo} removed`);
    }
  };

  /* ── Derived Data ── */
  const filteredMeds = useMemo(() => {
    return items.filter(i => {
      const q = search.toLowerCase();
      return (i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
        && (catFilter === "All" || i.category === catFilter);
    });
  }, [items, search, catFilter]);

  const filteredStocks = useMemo(() => {
    return stocks.filter(s => {
      const q = search.toLowerCase();
      const medName = (s.medicine?.name || "").toLowerCase();
      return (medName.includes(q) || s.batchNo.toLowerCase().includes(q))
        && (catFilter === "All" || s.medicine?.category === catFilter);
    });
  }, [stocks, search, catFilter]);

  const expiringStocks = useMemo(() => {
    return stocks.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
  }, [stocks]);

  const lowStockMeds = useMemo(() => items.filter(i => i.stock <= i.threshold), [items]);

  const medicineOptions = useMemo(() => {
    // Merge context items with hardcoded ones, avoiding duplicates by SKU
    const existingSkus = new Set(items.map(i => i.sku));
    return [...items, ...HARDCODED_MEDS.filter(m => !existingSkus.has(m.sku))];
  }, [items]);

  /* ── Stats ── */
  const totalItems = items.length;
  const lowCount = items.filter(i => i.stock > 0 && i.stock <= i.threshold).length;
  const oosCount = items.filter(i => i.stock === 0).length;
  const expiredCount = stocks.filter(s => daysUntil(s.expiryDate) <= 0).length;

  const TABS = [
    { id: "stock", icon: "package", label: "Inventory Master", badge: totalItems, danger: false },
    { id: "batches", icon: "layers", label: "Batch Records", badge: stocks.length, danger: false },
    { id: "alerts", icon: "alert", label: "Stock Alerts", badge: lowCount + oosCount, danger: lowCount + oosCount > 0 },
    { id: "expiry", icon: "calendar", label: "Expiry Tracker", badge: expiringStocks.length, danger: expiredCount > 0 },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 62px)" }}>
      <style>{INV_CSS}</style>

      {/* ══ TAB BAR ══ */}
      <div className="inv-topnav">
        {TABS.map(t => (
          <button key={t.id} className={`inv-tab${view === t.id ? " on" : ""}`} onClick={() => setView(t.id)}>
            <Ic n={t.icon} s={15} />
            {t.label}
            <span className={`inv-badge${t.danger ? " danger" : ""}`}>{t.badge}</span>
          </button>
        ))}
      </div>

      <div className="inv-body">

        {/* Controls - Only show in Inventory Master tab */}
        {view === 'stock' && (
          <div className="inv-ctrl">
            <div className="inv-search">
              <span className="inv-search-ic"><Ic n="search" s={14} /></span>
              <input className="inv-search-inp" placeholder="Search medicine, batch or SKU…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="inv-fsel" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
              {ALL_CATS.map(c => <option key={c}>{c}</option>)}
            </select>
            <button className="inv-restock-btn" onClick={() => handleOpenModal('add')}>
              <Ic n="plus" s={14} c="#fff" /> Add Stock Batch
            </button>
          </div>
        )}

        {/* ══ VIEW: STOCK MONITOR ══ */}
        {view === "stock" && (
          <>
            <div className="inv-sumcards">
              {[
                { val: totalItems, lbl: "Medicines", ic: "package", c: "var(--navy)", cls: "c-info" },
                { val: items.filter(i => i.stock > i.threshold).length, lbl: "Sufficient", ic: "check", c: "var(--ok)", cls: "c-ok" },
                { val: lowCount, lbl: "Low Stock", ic: "alert", c: "#f59e0b", cls: "c-low" },
                { val: oosCount, lbl: "Out of Stock", ic: "x", c: "#e53935", cls: "c-crit" },
              ].map(s => (
                <div key={s.lbl} className={`inv-scard ${s.cls}`}>
                  <div className="inv-scard-ico" style={{ background: s.c + "15" }}><Ic n={s.ic} s={18} c={s.c} /></div>
                  <div className="inv-scard-val">{s.val}</div>
                  <div className="inv-scard-lbl">{s.lbl}</div>
                </div>
              ))}
            </div>
            <div className="inv-tcard">
              <div className="inv-thdr"><span className="inv-thdr-title">Master Inventory Level</span></div>
              <table className="inv-table">
                <thead>
                  <tr><th>Medicine</th><th>Category</th><th>SKU</th><th>Total Stock</th><th>Threshold</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filteredMeds.map(med => {
                    const ss = stockStatus(med);
                    return (
                      <tr key={med._id}>
                        <td><div style={{ fontWeight: 800 }}>{med.name}</div><div style={{ fontSize: 10, color: "var(--soft)" }}>{med.unit}</div></td>
                        <td><span className="cat-chip" style={{ background: CAT_COLORS[med.category] + "15", color: CAT_COLORS[med.category] }}>{med.category}</span></td>
                        <td style={{ fontFamily: "monospace" }}>{med.sku}</td>
                        <td style={{ fontWeight: 800, fontSize: 14, color: ss.color }}>{med.stock}</td>
                        <td>{med.threshold}</td>
                        <td><span className={ss.cls}>{ss.label}</span></td>
                        <td>
                          <button className="tbl-act" onClick={() => handleOpenModal('add', med)} title="Add Stock Entry">
                            <Ic n="plus" s={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ══ VIEW: BATCH RECORDS ══ */}
        {view === "batches" && (
          <div className="inv-tcard">
            <div className="inv-thdr"><span className="inv-thdr-title">Detailed Batch-wise Stock Records</span></div>
            <table className="inv-table">
              <thead>
                <tr><th>Medicine</th><th>Batch No</th><th>Qty</th><th>Expiry</th><th>Unit Cost</th><th>Supplier</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredStocks.map(stock => (
                  <tr key={stock._id}>
                    <td style={{ fontWeight: 700 }}>{stock.medicine?.name}</td>
                    <td style={{ fontFamily: "monospace" }}>{stock.batchNo}</td>
                    <td style={{ fontWeight: 700 }}>{stock.quantity}</td>
                    <td>{fmtDate(stock.expiryDate)}</td>
                    <td>LKR {stock.unitCost}</td>
                    <td style={{ color: "var(--soft)" }}>{stock.supplier || "-"}</td>
                    <td>
                      <div className="tbl-act-group">
                        <button className="tbl-act" onClick={() => handleOpenModal('edit', stock)}><Ic n="edit" s={13} /></button>
                        <button className="tbl-act danger" onClick={() => handleDelete(stock._id, stock.batchNo)}><Ic n="trash" s={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ══ VIEW: ALERTS ══ */}
        {view === "alerts" && (
          <div className="inv-tcard">
            <div className="inv-thdr"><span className="inv-thdr-title">Items Requiring Attention</span></div>
            <table className="inv-table">
              <thead>
                <tr><th>Medicine</th><th>Status</th><th>Current Qty</th><th>Threshold</th><th>Difference</th><th>Action</th></tr>
              </thead>
              <tbody>
                {lowStockMeds.map(med => (
                  <tr key={med._id}>
                    <td style={{ fontWeight: 800 }}>{med.name}</td>
                    <td><span className={med.stock === 0 ? "ss-oos" : "ss-low"}>{med.stock === 0 ? "Out of Stock" : "Low Stock"}</span></td>
                    <td style={{ fontWeight: 800, color: "var(--danger)" }}>{med.stock}</td>
                    <td>{med.threshold}</td>
                    <td style={{ color: "var(--danger)", fontWeight: 600 }}>-{med.threshold - med.stock}</td>
                    <td><button className="inv-restock-btn" onClick={() => handleOpenModal('add', med)}>Restock Now</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ══ VIEW: EXPIRY ══ */}
        {view === "expiry" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {expiringStocks.map(s => {
              const days = daysUntil(s.expiryDate);
              const es = expiryStatus(days);
              return (
                <div key={s._id} className="exp-row">
                  <div style={{ width: 6, background: es.dot, alignSelf: "stretch" }} />
                  <div className="exp-grid">
                    <div><div className="exp-name">{s.medicine?.name}</div><div style={{ fontSize: 10, color: "var(--soft)" }}>SKU: {s.medicine?.sku}</div></div>
                    <div style={{ fontFamily: "monospace" }}>{s.batchNo}</div>
                    <div style={{ fontWeight: 700 }}>{s.quantity} units</div>
                    <div>{fmtDate(s.expiryDate)}</div>
                    <div style={{ color: es.dot, fontWeight: 800 }}>{days <= 0 ? "EXPIRED" : `${days} days`}</div>
                    <div><span className={`exp-chip ${es.cls}`}>{es.label}</span></div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

      </div>

      {/* ══ MODAL: ADD/EDIT STOCK ══ */}
      {
        stockModal.open && (
          <div className="rst-ov" onClick={() => setStockModal({ open: false })}>
            <div className="rst-box" onClick={e => e.stopPropagation()}>
              <div className="inv-thdr">
                <span className="inv-thdr-title">{stockModal.type === 'add' ? 'Add New Stock Batch' : 'Edit Stock Batch'}</span>
                <button className="tbl-act" onClick={() => setStockModal({ open: false })}><Ic n="x" s={14} /></button>
              </div>
              <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 15 }}>

                {stockModal.data?._id ? (
                  <div style={{ background: "var(--light)", padding: "12px 16px", borderRadius: 12, border: "1px solid var(--grey)" }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase", marginBottom: 4 }}>Medicine</div>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>
                      {(() => {
                        const mid = stockModal.type === 'edit' ? (stockModal.data.medicine?._id || stockModal.data.medicine) : stockModal.data._id;
                        const med = medicineOptions.find(m => m._id === mid);
                        return med ? `${med.name} (${med.sku})` : "Unknown Medicine";
                      })()}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>Select Medicine</label>
                    <select className="rst-sel" value={form.medicineId} onChange={e => {
                      const selected = medicineOptions.find(m => m._id === e.target.value);
                      setForm({ ...form, medicineId: e.target.value, supplier: selected?.supplier || form.supplier, unitCost: selected?.price || form.unitCost });
                    }}>
                      <option value="">-- Choose Medicine --</option>
                      <optgroup label="Shop Catalog">
                        {items.map(m => <option key={m._id} value={m._id}>{m.name} ({m.sku})</option>)}
                      </optgroup>
                      <optgroup label="Sample Medicines (Quick Select)">
                        {HARDCODED_MEDS.filter(hc => !items.some(i => i.sku === hc.sku)).map(hc => (
                          <option key={hc._id} value={hc._id}>{hc.name} ({hc.sku})</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                )}

                <div className="grid-2">
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--soft)", textTransform: "uppercase" }}>Batch Number</label>
                    <input className="rst-inp" value={form.batchNo} onChange={e => setForm({ ...form, batchNo: e.target.value })} placeholder="e.g. BT-992" />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--soft)", textTransform: "uppercase" }}>Quantity</label>
                    <input className="rst-inp" type="number" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="100" />
                  </div>
                </div>

                <div className="grid-2">
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--soft)", textTransform: "uppercase" }}>Expiry Date</label>
                    <input className="rst-inp" type="date" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--soft)", textTransform: "uppercase" }}>Purchase Date</label>
                    <input className="rst-inp" type="date" value={form.purchaseDate} onChange={e => setForm({ ...form, purchaseDate: e.target.value })} />
                  </div>
                </div>

                <div className="grid-2">
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--muted)", textTransform: "uppercase" }}>Unit Cost (LKR)</label>
                    <input className="rst-inp" type="number" value={form.unitCost} onChange={e => setForm({ ...form, unitCost: e.target.value })} placeholder="0.00" />
                  </div>
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--soft)", textTransform: "uppercase" }}>Supplier</label>
                    <input className="rst-inp" value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} placeholder="Supplier Name" />
                  </div>
                </div>

                {stockModal.type === 'edit' && (
                  <div>
                    <label style={{ fontSize: 10, fontWeight: 700, color: "var(--soft)", textTransform: "uppercase" }}>Reason for adjustment</label>
                    <input className="rst-inp" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="e.g. Correcting typo, Damaged stock..." />
                  </div>
                )}

                <div>
                  <label style={{ fontSize: 10, fontWeight: 700, color: "var(--soft)", textTransform: "uppercase" }}>Notes</label>
                  <textarea className="rst-inp" style={{ height: 60, resize: "none" }} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes..." />
                </div>

                <button className="inv-restock-btn" style={{ padding: 12, justifyContent: "center" }} onClick={handleSubmit}>
                  {stockModal.type === 'add' ? 'Create Batch' : 'Update Batch Information'}
                </button>

              </div>
            </div>
          </div>
        )
      }

      {/* ══ TOAST ══ */}
      {toast && <div className="inv-toast"><Ic n="check" s={18} c="#fff" /> {toast}</div>}
    </div >
  );
}
