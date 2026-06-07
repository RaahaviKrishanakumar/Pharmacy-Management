import { useState, useMemo } from "react";

/* ═══════════════════════════════════════════════════════════════
   SupplierPurchaseManagement.jsx — MediPredict Pro
   Three tabs:
     1. Supplier Directory  — profiles, contact details, history
     2. Purchase Orders     — create POs, track Pending / Delivered
     3. Restocking Log      — full history of stock additions
   Self-contained. No external props required.
═══════════════════════════════════════════════════════════════ */

/* ─── MOCK DATA ─────────────────────────────────────────── */
const SUPPLIERS_INIT = [
  { id: "SUP001", name: "PharmaCo Distributors", contact: "Dinesh Rathnayake", email: "dinesh@pharmaco.lk", phone: "+94 11 456 7890", address: "42 Galle Road, Colombo 03", category: "Pharmaceuticals", rating: 4.8, totalOrders: 48, totalSpend: 2840000, status: "Active", joined: "2019-03-14", lastOrder: "2026-02-18", tags: ["Antibiotics", "Analgesics", "Cardiac"], notes: "Preferred supplier for essential medicines. 30-day credit terms." },
  { id: "SUP002", name: "MediSupply Lanka",      contact: "Amali Perera",       email: "amali@medisupply.lk",  phone: "+94 77 234 5678", address: "15 Hospital Road, Kandy",      category: "Medical Supplies", rating: 4.5, totalOrders: 31, totalSpend: 1560000, status: "Active", joined: "2020-07-22", lastOrder: "2026-02-12", tags: ["Supplements", "Diabetic", "Pediatric"], notes: "Good for specialty medicines. 15-day payment terms." },
  { id: "SUP003", name: "SunPharma Imports",     contact: "Rajesh Kumar",       email: "rajesh@sunpharma.in",  phone: "+94 11 345 6789", address: "7 Nawam Mawatha, Colombo 02",  category: "Imports",          rating: 4.2, totalOrders: 22, totalSpend: 980000,  status: "Active", joined: "2021-01-10", lastOrder: "2026-01-30", tags: ["Respiratory", "Antihistamine", "OTC"], notes: "Import specialist. Longer lead times (14-21 days). COD only." },
  { id: "SUP004", name: "HealthBridge Pvt Ltd",  contact: "Nirmala Silva",      email: "nirmala@hbridge.lk",  phone: "+94 81 567 8901", address: "88 Main Street, Galle",        category: "Pharmaceuticals", rating: 3.9, totalOrders: 17, totalSpend: 620000,  status: "Active", joined: "2022-04-05", lastOrder: "2026-01-15", tags: ["Antacid", "Vitamins"], notes: "Backup supplier for over-the-counter items." },
  { id: "SUP005", name: "Ceylon Medical Corp",   contact: "Prasanna Jayawardena",email: "prasanna@cmc.lk",     phone: "+94 11 678 9012", address: "120 Union Place, Colombo 02",  category: "Medical Supplies", rating: 4.6, totalOrders: 39, totalSpend: 2100000, status: "Active", joined: "2019-11-20", lastOrder: "2026-02-20", tags: ["Surgical", "Cardiac", "Diabetic"], notes: "Excellent delivery record. 45-day credit available for large orders." },
  { id: "SUP006", name: "BioPharm Solutions",    contact: "Kasun Fernando",     email: "kasun@biopharm.lk",   phone: "+94 77 890 1234", address: "33 Baseline Road, Colombo 09", category: "Biologics",        rating: 4.7, totalOrders: 14, totalSpend: 1890000, status: "Inactive", joined: "2020-09-08", lastOrder: "2025-11-10", tags: ["Insulin", "Biologics", "Vaccines"], notes: "Cold-chain specialist. Currently on hold pending contract renewal." },
];

const PO_INIT = [
  { id: "PO-2026-042", supplierId: "SUP001", supplierName: "PharmaCo Distributors", date: "2026-02-20", expectedDelivery: "2026-02-27", status: "Pending",   total: 184500, items: [{ name: "Amoxicillin 250mg", qty: 500, unit: "Box", price: 185, subtotal: 92500 }, { name: "Panadol 500mg", qty: 300, unit: "Box", price: 120, subtotal: 36000 }, { name: "Atorvastatin 10mg", qty: 200, unit: "Box", price: 280, subtotal: 56000 }], notes: "Urgent — low stock on antibiotics", createdBy: "Dr. Arjuna Perera" },
  { id: "PO-2026-041", supplierId: "SUP005", supplierName: "Ceylon Medical Corp",   date: "2026-02-18", expectedDelivery: "2026-02-24", status: "Delivered", total: 312000, items: [{ name: "Insulin Glargine", qty: 100, unit: "Vial", price: 1800, subtotal: 180000 }, { name: "Metformin 500mg", qty: 400, unit: "Box", price: 150, subtotal: 60000 }, { name: "Losartan 50mg", qty: 240, unit: "Box", price: 300, subtotal: 72000 }], notes: "Monthly diabetic/cardiac restock", createdBy: "Dr. Arjuna Perera", deliveredDate: "2026-02-24" },
  { id: "PO-2026-040", supplierId: "SUP002", supplierName: "MediSupply Lanka",      date: "2026-02-14", expectedDelivery: "2026-02-20", status: "Delivered", total: 98400, items: [{ name: "Vitamin C 1000mg", qty: 300, unit: "Box", price: 145, subtotal: 43500 }, { name: "Zinc 50mg", qty: 200, unit: "Box", price: 110, subtotal: 22000 }, { name: "Multivitamin Complex", qty: 150, unit: "Box", price: 219, subtotal: 32850 }], notes: "", createdBy: "Nimasha Weerasekara", deliveredDate: "2026-02-19" },
  { id: "PO-2026-039", supplierId: "SUP003", supplierName: "SunPharma Imports",     date: "2026-02-10", expectedDelivery: "2026-02-24", status: "Pending",   total: 67200, items: [{ name: "Salbutamol Inhaler", qty: 120, unit: "Piece", price: 380, subtotal: 45600 }, { name: "Cetirizine 10mg", qty: 200, unit: "Box", price: 108, subtotal: 21600 }], notes: "Import clearance may delay delivery", createdBy: "Dr. Arjuna Perera" },
  { id: "PO-2026-038", supplierId: "SUP001", supplierName: "PharmaCo Distributors", date: "2026-02-05", expectedDelivery: "2026-02-12", status: "Delivered", total: 220800, items: [{ name: "Azithromycin 500mg", qty: 300, unit: "Box", price: 245, subtotal: 73500 }, { name: "Panadol 500mg", qty: 600, unit: "Box", price: 120, subtotal: 72000 }, { name: "Ibuprofen 400mg", qty: 500, unit: "Box", price: 150, subtotal: 75000 }], notes: "Regular February restock", createdBy: "Nimasha Weerasekara", deliveredDate: "2026-02-11" },
  { id: "PO-2026-037", supplierId: "SUP004", supplierName: "HealthBridge Pvt Ltd",  date: "2026-01-28", expectedDelivery: "2026-02-04", status: "Delivered", total: 44500, items: [{ name: "Omeprazole 20mg", qty: 300, unit: "Box", price: 95, subtotal: 28500 }, { name: "Antacid Suspension", qty: 80, unit: "Bottle", price: 200, subtotal: 16000 }], notes: "", createdBy: "Dr. Arjuna Perera", deliveredDate: "2026-02-03" },
];

const RESTOCK_INIT = [
  { id: "RS-0042", poId: "PO-2026-041", date: "2026-02-24", supplierId: "SUP005", supplierName: "Ceylon Medical Corp",   items: [{ name: "Insulin Glargine", qty: 100, unit: "Vial", prevStock: 18, newStock: 118 }, { name: "Metformin 500mg", qty: 400, unit: "Box", prevStock: 82, newStock: 482 }, { name: "Losartan 50mg", qty: 240, unit: "Box", prevStock: 56, newStock: 296 }], receivedBy: "Dr. Arjuna Perera",  notes: "All items inspected. Good condition." },
  { id: "RS-0041", poId: "PO-2026-040", date: "2026-02-19", supplierId: "SUP002", supplierName: "MediSupply Lanka",      items: [{ name: "Vitamin C 1000mg", qty: 300, unit: "Box", prevStock: 140, newStock: 440 }, { name: "Zinc 50mg", qty: 200, unit: "Box", prevStock: 45, newStock: 245 }, { name: "Multivitamin Complex", qty: 150, unit: "Box", prevStock: 60, newStock: 210 }], receivedBy: "Nimasha Weerasekara", notes: "Short expiry on Vitamin C — flagged for priority sale." },
  { id: "RS-0040", poId: "PO-2026-038", date: "2026-02-11", supplierId: "SUP001", supplierName: "PharmaCo Distributors", items: [{ name: "Azithromycin 500mg", qty: 300, unit: "Box", prevStock: 22, newStock: 322 }, { name: "Panadol 500mg", qty: 600, unit: "Box", prevStock: 118, newStock: 718 }, { name: "Ibuprofen 400mg", qty: 500, unit: "Box", prevStock: 88, newStock: 588 }], receivedBy: "Dr. Arjuna Perera",  notes: "" },
  { id: "RS-0039", poId: "PO-2026-037", date: "2026-02-03", supplierId: "SUP004", supplierName: "HealthBridge Pvt Ltd",  items: [{ name: "Omeprazole 20mg", qty: 300, unit: "Box", prevStock: 34, newStock: 334 }, { name: "Antacid Suspension", qty: 80, unit: "Bottle", prevStock: 12, newStock: 92 }], receivedBy: "Nimasha Weerasekara", notes: "One box of Omeprazole damaged — returned to supplier." },
  { id: "RS-0038", poId: "PO-2026-035", date: "2026-01-22", supplierId: "SUP005", supplierName: "Ceylon Medical Corp",   items: [{ name: "Insulin Glargine", qty: 80, unit: "Vial", prevStock: 9, newStock: 89 }, { name: "Metformin 500mg", qty: 300, unit: "Box", prevStock: 44, newStock: 344 }], receivedBy: "Dr. Arjuna Perera",  notes: "Emergency restock — stock had reached critical level." },
  { id: "RS-0037", poId: "PO-2026-033", date: "2026-01-15", supplierId: "SUP001", supplierName: "PharmaCo Distributors", items: [{ name: "Panadol 500mg", qty: 400, unit: "Box", prevStock: 55, newStock: 455 }, { name: "Amoxicillin 250mg", qty: 300, unit: "Box", prevStock: 28, newStock: 328 }], receivedBy: "Nimasha Weerasekara", notes: "" },
];

const MEDICINE_LIST = ["Panadol 500mg","Amoxicillin 250mg","Metformin 500mg","Cetirizine 10mg","Atorvastatin 10mg","Salbutamol Inhaler","Insulin Glargine","Vitamin C 1000mg","Ibuprofen 400mg","Omeprazole 20mg","Azithromycin 500mg","Losartan 50mg","Zinc 50mg","Multivitamin Complex","Antacid Suspension"];
const CAT_COLOR = { Pharmaceuticals: "#0a2a5e", "Medical Supplies": "#0097a7", Imports: "#558b2f", Biologics: "#6a1b9a", default: "#5b7a9e" };
const STAR_COLOR = "#f59e0b";

/* ─── CSS ────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{font-family:'Sora',sans-serif;background:#f0f4fa;color:#0a2a5e}
input,button,select,textarea{font-family:'Sora',sans-serif}
:root{
  --navy:#0a2a5e;--navy-l:#0d3570;--navy-d:#071d42;
  --cyan:#00bcd4;--cyan-d:#0097a7;--cyan-pale:rgba(0,188,212,.10);
  --light:#f0f4fa;--grey:#e2e9f3;--white:#fff;--muted:#5b7a9e;--soft:#8faabb;
  --ok:#43a047;--ok-p:rgba(67,160,71,.10);
  --warn:#f59e0b;--warn-p:rgba(245,158,11,.10);
  --danger:#e53935;--danger-p:rgba(229,57,53,.10);
  --purple:#6a1b9a;--purple-p:rgba(106,27,154,.10);
  --sh:0 2px 16px rgba(10,42,94,.07);--sh2:0 8px 32px rgba(10,42,94,.13);--sh3:0 20px 60px rgba(10,42,94,.18);
}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideIn{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
@keyframes pop{0%{transform:scale(.92);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes spin{to{transform:rotate(360deg)}}
.fu{animation:fadeUp .38s ease both}
.fu1{animation:fadeUp .38s .07s ease both}
.fu2{animation:fadeUp .38s .14s ease both}
.fu3{animation:fadeUp .38s .22s ease both}
.si{animation:slideIn .32s ease both}

/* ══ APP SHELL ══ */
.spm-app{display:flex;min-height:100vh;background:var(--light)}

/* ══ SIDEBAR ══ */
.spm-sb{width:256px;flex-shrink:0;background:var(--navy-d);display:flex;flex-direction:column;position:fixed;inset:0 auto 0 0;z-index:100}
.spm-sb-logo{display:flex;align-items:center;gap:12px;padding:22px 24px 20px;border-bottom:1px solid rgba(255,255,255,.07)}
.spm-sb-logo-text{font-size:14px;font-weight:800;color:#fff;line-height:1.2}
.spm-sb-logo-text span{color:var(--cyan)}
.spm-sb-logo-sub{font-size:9px;color:rgba(255,255,255,.28);letter-spacing:.5px;text-transform:uppercase;margin-top:2px}
.spm-sb-nav{flex:1;padding:16px 0;overflow-y:auto}
.spm-sb-sec{font-size:9px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:rgba(255,255,255,.18);padding:0 24px;margin:14px 0 5px}
.spm-sb-item{display:flex;align-items:center;gap:12px;padding:12px 24px;cursor:pointer;font-size:13px;font-weight:500;color:rgba(255,255,255,.45);transition:all .15s;position:relative;border:none;background:none;width:100%;text-align:left}
.spm-sb-item:hover{color:rgba(255,255,255,.9);background:rgba(255,255,255,.04)}
.spm-sb-item.on{color:#fff;background:rgba(0,188,212,.13)}
.spm-sb-item.on::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--cyan);border-radius:0 2px 2px 0}
.spm-sb-ico{width:18px;flex-shrink:0;display:flex;align-items:center;justify-content:center}
.spm-sb-badge{margin-left:auto;font-size:9px;font-weight:800;padding:2px 7px;border-radius:100px;background:rgba(229,57,53,.2);color:#ff6b6b;border:1px solid rgba(229,57,53,.3)}
.spm-sb-bot{padding:16px 20px;border-top:1px solid rgba(255,255,255,.07)}
.spm-sb-stats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}
.spm-sb-mini{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:9px;padding:9px 11px;text-align:center}
.spm-sb-mini-v{font-size:15px;font-weight:900;color:#fff;font-family:'JetBrains Mono',monospace}
.spm-sb-mini-l{font-size:8px;color:rgba(255,255,255,.26);font-weight:600;text-transform:uppercase;letter-spacing:.4px;margin-top:2px}
.spm-sb-user{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;cursor:pointer;transition:background .15s;margin-bottom:5px}
.spm-sb-user:hover{background:rgba(255,255,255,.05)}
.spm-sb-av{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#0a2a5e,#0d3b7a);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;flex-shrink:0;border:2px solid rgba(255,255,255,.14)}
.spm-sb-un{font-size:12px;font-weight:700;color:#fff;line-height:1.2}
.spm-sb-ur{font-size:10px;color:rgba(255,255,255,.3);font-weight:500}
.spm-sb-logout{display:flex;align-items:center;gap:8px;width:100%;padding:9px 10px;font-size:12px;font-weight:600;color:rgba(229,57,53,.6);background:none;border:none;cursor:pointer;transition:all .15s;text-align:left;border-radius:9px}
.spm-sb-logout:hover{color:var(--danger);background:rgba(229,57,53,.08)}

/* ══ MAIN ══ */
.spm-main{margin-left:256px;flex:1;display:flex;flex-direction:column;min-height:100vh}

/* ══ TOPBAR ══ */
.spm-topbar{height:64px;background:#fff;border-bottom:1px solid var(--grey);display:flex;align-items:center;justify-content:space-between;padding:0 30px;position:sticky;top:0;z-index:50;box-shadow:0 2px 10px rgba(10,42,94,.06)}
.spm-tb-left{display:flex;align-items:center;gap:14px}
.spm-bc{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--muted)}
.spm-bc b{font-size:13px;font-weight:700;color:var(--navy)}
.spm-bc-div{color:var(--grey)}
.spm-tb-divider{width:1px;height:24px;background:var(--grey)}
.spm-tb-search{position:relative;width:230px}
.spm-tb-search-ic{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.spm-tb-search input{width:100%;padding:8px 12px 8px 34px;border:1.5px solid var(--grey);border-radius:10px;background:var(--light);font-size:12px;color:var(--navy);outline:none;transition:all .2s}
.spm-tb-search input:focus{border-color:var(--navy);background:#fff}
.spm-tb-right{display:flex;align-items:center;gap:8px}
.spm-tb-btn{display:flex;align-items:center;gap:6px;padding:8px 16px;border-radius:10px;font-size:12px;font-weight:700;cursor:pointer;transition:all .2s;border:none;white-space:nowrap}
.spm-tb-btn-primary{background:var(--navy);color:#fff}.spm-tb-btn-primary:hover{background:var(--navy-l);transform:translateY(-1px)}
.spm-tb-btn-ghost{background:#fff;color:var(--muted);border:1.5px solid var(--grey)}.spm-tb-btn-ghost:hover{border-color:var(--navy);color:var(--navy)}
.spm-tb-notif{position:relative;width:36px;height:36px;border-radius:10px;border:1.5px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .2s;color:var(--muted)}
.spm-tb-notif:hover{border-color:var(--cyan);color:var(--cyan-d)}
.spm-tb-notif-dot{position:absolute;top:6px;right:6px;width:7px;height:7px;border-radius:50%;background:var(--danger);border:1.5px solid #fff}
.spm-tb-profile{display:flex;align-items:center;gap:8px;padding:6px 13px;border-radius:10px;border:1.5px solid var(--grey);background:#fff;cursor:pointer;transition:all .2s}
.spm-tb-profile:hover{border-color:var(--cyan)}
.spm-tb-av{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#0a2a5e,#0d3b7a);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#fff}
.spm-tb-name{font-size:12px;font-weight:700;color:var(--navy)}
.spm-tb-role{font-size:9px;font-weight:700;padding:2px 7px;border-radius:100px;background:var(--cyan-pale);color:var(--cyan-d);text-transform:uppercase;letter-spacing:.4px}

/* ══ CONTENT ══ */
.spm-body{padding:26px 30px;flex:1}

/* ══ PAGE HEADER ══ */
.spm-page-hdr{margin-bottom:24px}
.spm-page-ttl{font-size:24px;font-weight:900;color:var(--navy);letter-spacing:-.03em;line-height:1}
.spm-page-sub{font-size:13px;color:var(--muted);margin-top:5px}
.spm-page-actions{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}

/* ══ KPI STRIP ══ */
.spm-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:24px}
.spm-kpi{background:#fff;border:1px solid var(--grey);border-radius:16px;padding:18px 20px;box-shadow:var(--sh);transition:all .22s;position:relative;overflow:hidden}
.spm-kpi::after{content:'';position:absolute;inset:0;opacity:0;transition:opacity .22s}
.spm-kpi:hover{transform:translateY(-2px);box-shadow:var(--sh2)}
.spm-kpi-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px}
.spm-kpi-ico{width:46px;height:46px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0}
.spm-kpi-chip{font-size:10px;font-weight:700;padding:4px 9px;border-radius:100px;display:flex;align-items:center;gap:4px}
.spm-kpi-chip.ok{background:var(--ok-p);color:var(--ok)}
.spm-kpi-chip.warn{background:var(--warn-p);color:var(--warn)}
.spm-kpi-chip.info{background:var(--cyan-pale);color:var(--cyan-d)}
.spm-kpi-v{font-size:28px;font-weight:900;color:var(--navy);font-family:'JetBrains Mono',monospace;line-height:1;margin-bottom:4px}
.spm-kpi-l{font-size:11px;color:var(--soft);font-weight:600;text-transform:uppercase;letter-spacing:.5px}
.spm-kpi-sub{font-size:11px;color:var(--muted);margin-top:5px}

/* ══ TAB BAR ══ */
.spm-tabs{display:flex;gap:0;background:#fff;border:1px solid var(--grey);border-radius:14px;padding:5px;margin-bottom:24px;box-shadow:var(--sh)}
.spm-tab{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 16px;font-size:13px;font-weight:600;color:var(--muted);cursor:pointer;border:none;background:none;border-radius:10px;transition:all .18s;position:relative;white-space:nowrap}
.spm-tab:hover{color:var(--navy);background:var(--light)}
.spm-tab.on{color:var(--navy);background:var(--light);font-weight:700;box-shadow:0 2px 8px rgba(10,42,94,.09)}
.spm-tab-badge{font-size:9px;font-weight:800;padding:2px 7px;border-radius:100px;background:var(--danger-p);color:var(--danger)}
.spm-tab-badge.pend{background:var(--warn-p);color:var(--warn)}

/* ══ SUPPLIER DIRECTORY ══ */
.spm-dir-toolbar{display:flex;align-items:center;gap:10px;margin-bottom:18px;flex-wrap:wrap}
.spm-search-wrap{position:relative;flex:1;min-width:200px}
.spm-search-ic{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.spm-search-inp{width:100%;padding:9px 13px 9px 34px;border:1.5px solid var(--grey);border-radius:10px;background:#fff;font-size:12px;color:var(--navy);outline:none;transition:all .2s}
.spm-search-inp:focus{border-color:var(--navy)}
.spm-sel{padding:9px 13px;border:1.5px solid var(--grey);border-radius:10px;background:#fff;font-size:12px;color:var(--navy);outline:none;cursor:pointer;transition:border .2s;font-family:'Sora',sans-serif}
.spm-sel:focus{border-color:var(--navy)}

.spm-sup-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px}
.spm-sup-card{background:#fff;border:1.5px solid var(--grey);border-radius:18px;padding:20px;box-shadow:var(--sh);transition:all .22s;cursor:pointer;position:relative;overflow:hidden}
.spm-sup-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;opacity:0;transition:opacity .22s}
.spm-sup-card:hover{transform:translateY(-3px);box-shadow:var(--sh2)}
.spm-sup-card:hover::before{opacity:1}
.spm-sup-card-hdr{display:flex;align-items:flex-start;gap:13px;margin-bottom:14px}
.spm-sup-av{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;color:#fff;flex-shrink:0}
.spm-sup-name{font-size:15px;font-weight:800;color:var(--navy);line-height:1.2;margin-bottom:3px}
.spm-sup-cat{font-size:10px;font-weight:700;padding:2px 8px;border-radius:100px;display:inline-block;margin-bottom:4px}
.spm-sup-contact{font-size:11px;color:var(--muted);display:flex;align-items:center;gap:5px}
.spm-sup-status{position:absolute;top:16px;right:16px;font-size:9px;font-weight:800;padding:3px 9px;border-radius:100px;text-transform:uppercase;letter-spacing:.5px}
.spm-sup-status.active{background:var(--ok-p);color:var(--ok)}
.spm-sup-status.inactive{background:rgba(100,100,100,.1);color:#888}
.spm-sup-meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}
.spm-sup-meta-item{background:var(--light);border-radius:10px;padding:9px 11px}
.spm-sup-meta-v{font-size:15px;font-weight:900;color:var(--navy);font-family:'JetBrains Mono',monospace;line-height:1}
.spm-sup-meta-l{font-size:9px;color:var(--soft);font-weight:600;text-transform:uppercase;letter-spacing:.4px;margin-top:2px}
.spm-sup-rating{display:flex;align-items:center;gap:4px;margin-bottom:10px}
.spm-sup-rating-v{font-size:13px;font-weight:800;color:var(--navy);font-family:'JetBrains Mono',monospace}
.spm-sup-tags{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:14px}
.spm-sup-tag{font-size:9px;font-weight:700;padding:2px 8px;border-radius:100px;background:var(--light);color:var(--muted);border:1px solid var(--grey)}
.spm-sup-footer{display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--grey);padding-top:12px}
.spm-sup-last{font-size:11px;color:var(--soft)}
.spm-sup-actions{display:flex;gap:7px}
.spm-btn-sm{padding:6px 13px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;transition:all .18s;border:none}
.spm-btn-sm-outline{background:#fff;color:var(--navy);border:1.5px solid var(--grey)}.spm-btn-sm-outline:hover{border-color:var(--navy)}
.spm-btn-sm-primary{background:var(--navy);color:#fff}.spm-btn-sm-primary:hover{background:var(--navy-l)}

/* ══ SUPPLIER DETAIL PANEL ══ */
.spm-detail-overlay{position:fixed;inset:0;background:rgba(7,29,66,.5);backdrop-filter:blur(4px);z-index:200;display:flex;align-items:stretch;justify-content:flex-end}
.spm-detail-panel{width:460px;background:#fff;display:flex;flex-direction:column;box-shadow:var(--sh3);animation:slideIn .3s ease}
.spm-dp-hdr{padding:22px 24px 20px;border-bottom:1px solid var(--grey);display:flex;align-items:flex-start;gap:14px;flex-shrink:0}
.spm-dp-av{width:56px;height:56px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;color:#fff;flex-shrink:0}
.spm-dp-name{font-size:18px;font-weight:900;color:var(--navy);line-height:1.2;margin-bottom:4px}
.spm-dp-close{margin-left:auto;width:32px;height:32px;border-radius:9px;border:1.5px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .18s;flex-shrink:0}
.spm-dp-close:hover{border-color:var(--danger);color:var(--danger)}
.spm-dp-body{flex:1;overflow-y:auto;padding:22px 24px}
.spm-dp-sec{margin-bottom:22px}
.spm-dp-sec-ttl{font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--soft);margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid var(--grey)}
.spm-dp-row{display:flex;align-items:center;gap:10px;margin-bottom:9px;font-size:13px}
.spm-dp-row-l{color:var(--muted);font-weight:500;width:110px;flex-shrink:0}
.spm-dp-row-v{color:var(--navy);font-weight:600;flex:1}
.spm-dp-notes{background:var(--light);border-radius:11px;padding:13px 14px;font-size:12px;color:var(--muted);line-height:1.6;font-style:italic}
.spm-dp-history{display:flex;flex-direction:column;gap:8px}
.spm-dp-hist-item{display:flex;align-items:center;gap:11px;padding:10px 13px;background:var(--light);border-radius:11px}
.spm-dp-hist-id{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;color:var(--cyan-d);min-width:90px}
.spm-dp-hist-info{flex:1}
.spm-dp-hist-date{font-size:11px;color:var(--muted)}
.spm-dp-hist-amt{font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:var(--navy)}
.spm-dp-hist-status{font-size:9px;font-weight:800;padding:2px 8px;border-radius:100px}
.spm-dp-hist-status.delivered{background:var(--ok-p);color:var(--ok)}
.spm-dp-hist-status.pending{background:var(--warn-p);color:var(--warn)}

/* ══ PURCHASE ORDERS ══ */
.spm-po-toolbar{display:flex;align-items:center;gap:10px;margin-bottom:20px;flex-wrap:wrap}
.spm-po-filter-btns{display:flex;gap:6px}
.spm-po-filter-btn{padding:8px 16px;border-radius:9px;font-size:12px;font-weight:700;border:1.5px solid var(--grey);background:#fff;color:var(--muted);cursor:pointer;transition:all .18s}
.spm-po-filter-btn.on{border-color:var(--navy);background:var(--navy);color:#fff}
.spm-po-list{display:flex;flex-direction:column;gap:12px}
.spm-po-row{background:#fff;border:1.5px solid var(--grey);border-radius:16px;padding:18px 20px;box-shadow:var(--sh);transition:all .2s;cursor:pointer}
.spm-po-row:hover{border-color:rgba(10,42,94,.25);transform:translateY(-1px);box-shadow:var(--sh2)}
.spm-po-row-hdr{display:flex;align-items:center;gap:14px;margin-bottom:12px}
.spm-po-id{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:var(--cyan-d);min-width:110px}
.spm-po-supplier{font-size:14px;font-weight:700;color:var(--navy);flex:1}
.spm-po-date{font-size:11px;color:var(--muted)}
.spm-po-status-pend{font-size:10px;font-weight:800;padding:4px 11px;border-radius:100px;background:var(--warn-p);color:var(--warn);border:1px solid rgba(245,158,11,.25)}
.spm-po-status-del{font-size:10px;font-weight:800;padding:4px 11px;border-radius:100px;background:var(--ok-p);color:var(--ok);border:1px solid rgba(67,160,71,.25)}
.spm-po-items-strip{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.spm-po-item-chip{font-size:10px;font-weight:600;padding:3px 9px;border-radius:100px;background:var(--light);color:var(--muted);border:1px solid var(--grey)}
.spm-po-footer{display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--grey);padding-top:11px}
.spm-po-total{font-family:'JetBrains Mono',monospace;font-size:16px;font-weight:900;color:var(--navy)}
.spm-po-delivery{font-size:11px;color:var(--muted);display:flex;align-items:center;gap:5px}
.spm-po-delivery.late{color:var(--danger)}
.spm-po-actions{display:flex;gap:7px}

/* ══ PO DETAIL PANEL ══ */
.spm-pod-panel{width:500px;background:#fff;display:flex;flex-direction:column;box-shadow:var(--sh3);animation:slideIn .3s ease}
.spm-pod-hdr{padding:22px 24px;border-bottom:1px solid var(--grey);display:flex;align-items:center;gap:14px;flex-shrink:0}
.spm-pod-body{flex:1;overflow-y:auto;padding:24px}
.spm-pod-items-table{width:100%;border-collapse:collapse;margin-top:12px}
.spm-pod-items-table th{text-align:left;font-size:9px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--soft);padding:8px 12px;background:var(--light)}
.spm-pod-items-table th:first-child{border-radius:8px 0 0 8px}.spm-pod-items-table th:last-child{border-radius:0 8px 8px 0;text-align:right}
.spm-pod-items-table td{padding:11px 12px;border-bottom:1px solid var(--grey);font-size:12px;vertical-align:middle}
.spm-pod-items-table td:last-child{text-align:right;font-family:'JetBrains Mono',monospace;font-weight:700;color:var(--navy)}
.spm-pod-items-table tbody tr:last-child td{border-bottom:none}
.spm-pod-total-row{display:flex;align-items:center;justify-content:space-between;padding:13px 14px;background:var(--navy);border-radius:11px;margin-top:12px}
.spm-pod-total-l{font-size:12px;font-weight:700;color:rgba(255,255,255,.6)}
.spm-pod-total-v{font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:900;color:#fff}
.spm-pod-timeline{display:flex;flex-direction:column;gap:0;margin-top:12px}
.spm-pod-tl-item{display:flex;gap:14px;padding-bottom:16px;position:relative}
.spm-pod-tl-item:last-child{padding-bottom:0}
.spm-pod-tl-dot{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:12px;z-index:1}
.spm-pod-tl-dot.done{background:var(--ok-p);border:2px solid var(--ok)}
.spm-pod-tl-dot.active{background:var(--warn-p);border:2px solid var(--warn)}
.spm-pod-tl-dot.idle{background:var(--light);border:2px solid var(--grey)}
.spm-pod-tl-item:not(:last-child) .spm-pod-tl-dot::after{content:'';position:absolute;left:13px;top:28px;bottom:0;width:2px;background:var(--grey)}
.spm-pod-tl-info{flex:1;padding-top:2px}
.spm-pod-tl-label{font-size:13px;font-weight:700;color:var(--navy)}
.spm-pod-tl-sub{font-size:11px;color:var(--muted);margin-top:2px}
.spm-pod-foot{padding:16px 24px;border-top:1px solid var(--grey);display:flex;gap:10px;flex-shrink:0}

/* ══ CREATE PO MODAL ══ */
.spm-modal-ov{position:fixed;inset:0;background:rgba(7,29,66,.55);backdrop-filter:blur(5px);z-index:300;display:flex;align-items:flex-start;justify-content:center;padding:40px 20px;overflow-y:auto}
.spm-modal{background:#fff;border-radius:22px;width:100%;max-width:680px;box-shadow:var(--sh3);animation:pop .22s ease}
.spm-modal-hdr{display:flex;align-items:center;justify-content:space-between;padding:22px 26px;border-bottom:1px solid var(--grey);position:sticky;top:0;background:#fff;z-index:1;border-radius:22px 22px 0 0}
.spm-modal-ttl{font-size:18px;font-weight:900;color:var(--navy)}
.spm-modal-sub{font-size:12px;color:var(--muted);margin-top:3px}
.spm-modal-cls{width:32px;height:32px;border-radius:9px;border:1.5px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .2s}
.spm-modal-cls:hover{border-color:var(--danger);color:var(--danger)}
.spm-modal-body{padding:24px 26px}
.spm-modal-foot{padding:18px 26px;border-top:1px solid var(--grey);display:flex;gap:10px}
.spm-modal-section{margin-bottom:22px}
.spm-modal-sec-ttl{font-size:10px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:var(--soft);margin-bottom:14px}
.spm-form-row{display:grid;gap:14px;margin-bottom:14px}
.spm-form-row-2{grid-template-columns:1fr 1fr}
.spm-form-row-3{grid-template-columns:1fr 1fr 1fr}
.spm-field{display:flex;flex-direction:column;gap:7px}
.spm-fl{font-size:10px;font-weight:700;color:var(--soft);letter-spacing:1.2px;text-transform:uppercase}
.spm-inp{width:100%;background:var(--light);border:1.5px solid var(--grey);border-radius:11px;padding:11px 14px;color:var(--navy);font-size:13px;outline:none;transition:all .2s;font-family:'Sora',sans-serif}
.spm-inp:focus{border-color:var(--navy);background:#fff;box-shadow:0 0 0 3px rgba(10,42,94,.05)}
.spm-inp.err{border-color:var(--danger);background:rgba(229,57,53,.03)}
.spm-err{font-size:10px;color:var(--danger);font-weight:600;margin-top:2px}

/* PO Items table in modal */
.spm-po-items-hdr{display:grid;grid-template-columns:1fr 80px 90px 80px 36px;gap:10px;padding:8px 12px;background:var(--light);border-radius:10px 10px 0 0;font-size:9px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--soft)}
.spm-po-item-row{display:grid;grid-template-columns:1fr 80px 90px 80px 36px;gap:10px;padding:10px 12px;border-bottom:1px solid var(--grey);align-items:center}
.spm-po-item-row:last-child{border-bottom:none}
.spm-po-item-subtotal{font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:var(--navy);text-align:right}
.spm-add-item-btn{display:flex;align-items:center;gap:7px;padding:10px 14px;border-radius:10px;border:1.5px dashed var(--grey);background:#fff;color:var(--muted);font-size:12px;font-weight:600;cursor:pointer;width:100%;transition:all .18s;margin-top:8px}
.spm-add-item-btn:hover{border-color:var(--cyan-d);color:var(--cyan-d)}
.spm-remove-btn{width:28px;height:28px;border-radius:7px;border:1.5px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .18s;flex-shrink:0}
.spm-remove-btn:hover{border-color:var(--danger);color:var(--danger)}
.spm-po-total-preview{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:var(--navy);border-radius:11px;margin-top:4px}
.spm-po-total-preview-l{font-size:12px;color:rgba(255,255,255,.5);font-weight:600}
.spm-po-total-preview-v{font-family:'JetBrains Mono',monospace;font-size:18px;font-weight:900;color:#fff}

/* ══ BUTTONS ══ */
.spm-btn{padding:12px 24px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer;transition:all .2s;border:none;display:flex;align-items:center;gap:7px}
.spm-btn-primary{background:var(--navy);color:#fff;flex:1;justify-content:center}.spm-btn-primary:hover{background:var(--navy-l);transform:translateY(-1px)}
.spm-btn-cancel{background:#fff;color:var(--navy);border:1.5px solid var(--grey);min-width:110px;justify-content:center}.spm-btn-cancel:hover{border-color:var(--navy)}
.spm-btn-danger{background:var(--danger);color:#fff;justify-content:center}.spm-btn-danger:hover{background:#c62828}
.spm-btn-success{background:var(--ok);color:#fff;justify-content:center}.spm-btn-success:hover{background:#388e3c}

/* ══ RESTOCK LOG ══ */
.spm-rs-list{display:flex;flex-direction:column;gap:14px}
.spm-rs-card{background:#fff;border:1.5px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:var(--sh);transition:all .2s}
.spm-rs-card:hover{border-color:rgba(10,42,94,.2);box-shadow:var(--sh2)}
.spm-rs-card-hdr{display:flex;align-items:center;gap:14px;padding:16px 20px;border-bottom:1px solid var(--grey)}
.spm-rs-id{font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:var(--cyan-d);min-width:80px}
.spm-rs-supplier{font-size:14px;font-weight:700;color:var(--navy);flex:1}
.spm-rs-date{font-size:11px;color:var(--muted)}
.spm-rs-po{font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--muted);background:var(--light);padding:3px 9px;border-radius:6px}
.spm-rs-received{font-size:11px;color:var(--muted)}
.spm-rs-items{padding:14px 20px 0}
.spm-rs-item-row{display:grid;grid-template-columns:1fr 60px 60px 60px;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid var(--grey)}
.spm-rs-item-row:last-child{border-bottom:none}
.spm-rs-item-name{font-size:13px;font-weight:700;color:var(--navy)}
.spm-rs-item-unit{font-size:10px;color:var(--muted)}
.spm-rs-qty{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:var(--ok);text-align:center}
.spm-rs-stock-change{display:flex;align-items:center;gap:4px;font-family:'JetBrains Mono',monospace;font-size:11px;justify-content:flex-end}
.spm-rs-arrow{color:var(--ok);font-weight:900;font-size:12px}
.spm-rs-card-footer{display:flex;align-items:center;gap:10px;padding:12px 20px;border-top:1px solid var(--grey);background:var(--light)}
.spm-rs-card-note{font-size:11px;color:var(--muted);flex:1;font-style:italic}
.spm-rs-total-items{font-size:11px;font-weight:700;color:var(--navy);background:#fff;padding:4px 11px;border-radius:7px;border:1px solid var(--grey)}

/* ══ TOAST ══ */
.spm-toast{position:fixed;bottom:28px;right:28px;z-index:999;display:flex;align-items:center;gap:12px;background:#fff;border:1.5px solid var(--grey);border-radius:16px;padding:14px 18px;box-shadow:var(--sh3);animation:slideIn .3s ease;min-width:280px}
.spm-toast-ico{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.spm-toast-msg{font-size:13px;font-weight:700;color:var(--navy)}
.spm-toast-sub{font-size:11px;color:var(--muted);margin-top:2px}

/* ══ EMPTY STATE ══ */
.spm-empty{text-align:center;padding:60px 20px}
.spm-empty-ico{font-size:48px;margin-bottom:12px;opacity:.35}
.spm-empty-txt{font-size:15px;font-weight:700;color:var(--navy);margin-bottom:5px}
.spm-empty-sub{font-size:12px;color:var(--muted)}
`;

/* ─── ICONS ──────────────────────────────────────────────── */
const IC = {
  building2: <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h.01M15 9h.01M9 15h.01M15 15h.01"/></>,
  shoppingCart: <><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></>,
  clipboardList: <><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="13" y2="16"/></>,
  search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  check: <polyline points="20 6 9 17 4 12"/>,
  truck: <><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></>,
  package: <><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></>,
  phone: <><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.63 19.79 19.79 0 01.09 2a2 2 0 012-2h3a2 2 0 012 2 15.77 15.77 0 00.4 3.42 2 2 0 01-.45 2.11L5.91 8.09a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 15.77 15.77 0 003.42.4 2 2 0 012 2z"/></>,
  mail: <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
  mapPin: <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
  chevronD: <polyline points="6 9 12 15 18 9"/>,
  chevronL: <polyline points="15 18 9 12 15 6"/>,
  chevronR: <polyline points="9 18 15 12 9 6"/>,
  bell: <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></>,
  logOut: <><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
  edit: <><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
  eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
  filter: <><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></>,
  trendUp: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
  alertTriangle: <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  refresh: <><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></>,
  fileText: <><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></>,
  hash: <><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></>,
};
const Ic = ({ n, s = 14, c = "currentColor" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{IC[n]}</svg>
);

const Logo = () => (
  <svg width={30} height={30} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="lgN" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#0a2a5e"/><stop offset="100%" stopColor="#0d3b7a"/></linearGradient>
      <linearGradient id="lgS" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#c0cfe8"/><stop offset="50%" stopColor="#e8eef8"/><stop offset="100%" stopColor="#8899bb"/></linearGradient>
    </defs>
    <polygon points="50,4 93,27 93,73 50,96 7,73 7,27" fill="url(#lgS)"/>
    <polygon points="50,10 87,30 87,70 50,90 13,70 13,30" fill="url(#lgN)"/>
    <text x="50" y="66" textAnchor="middle" fontFamily="Arial Black" fontWeight="900" fontSize="38" fill="white" opacity=".95">M</text>
  </svg>
);

/* ─── HELPERS ────────────────────────────────────────────── */
const fmtRs = v => `Rs.${v.toLocaleString()}`;
const fmtDate = d => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const supColor = cat => CAT_COLOR[cat] || CAT_COLOR.default;
const supInitials = name => name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
const Stars = ({ v }) => (
  <div className="spm-sup-rating">
    {[1, 2, 3, 4, 5].map(i => (
      <svg key={i} width={13} height={13} viewBox="0 0 24 24" fill={i <= Math.round(v) ? STAR_COLOR : "none"} stroke={STAR_COLOR} strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    ))}
    <span className="spm-sup-rating-v">{v}</span>
  </div>
);

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function SupplierPurchaseManagement() {
  const [tab, setTab] = useState("suppliers");
  const [suppliers, setSuppliers] = useState(SUPPLIERS_INIT);
  const [pos, setPOs] = useState(PO_INIT);
  const [restockLog] = useState(RESTOCK_INIT);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedPO, setSelectedPO] = useState(null);
  const [showCreatePO, setShowCreatePO] = useState(false);
  const [toast, setToast] = useState(null);
  const [supSearch, setSupSearch] = useState("");
  const [supFilter, setSupFilter] = useState("all");
  const [poFilter, setPoFilter] = useState("all");
  const [poSearch, setPoSearch] = useState("");
  const [rsSearch, setRsSearch] = useState("");

  const fire = (msg, sub = "", type = "ok") => {
    setToast({ msg, sub, type });
    setTimeout(() => setToast(null), 3200);
  };

  const pendingCount = pos.filter(p => p.status === "Pending").length;

  /* ── STATS ── */
  const totalSpend = suppliers.reduce((s, x) => s + x.totalSpend, 0);
  const activeSuppliers = suppliers.filter(s => s.status === "Active").length;
  const deliveredPOs = pos.filter(p => p.status === "Delivered").length;

  /* ── FILTERED SUPPLIERS ── */
  const filteredSuppliers = useMemo(() => {
    let arr = [...suppliers];
    if (supSearch) {
      const lq = supSearch.toLowerCase();
      arr = arr.filter(s => s.name.toLowerCase().includes(lq) || s.contact.toLowerCase().includes(lq) || s.category.toLowerCase().includes(lq));
    }
    if (supFilter === "active") arr = arr.filter(s => s.status === "Active");
    if (supFilter === "inactive") arr = arr.filter(s => s.status === "Inactive");
    return arr;
  }, [suppliers, supSearch, supFilter]);

  /* ── FILTERED POs ── */
  const filteredPOs = useMemo(() => {
    let arr = [...pos];
    if (poSearch) { const lq = poSearch.toLowerCase(); arr = arr.filter(p => p.id.toLowerCase().includes(lq) || p.supplierName.toLowerCase().includes(lq)); }
    if (poFilter === "pending") arr = arr.filter(p => p.status === "Pending");
    if (poFilter === "delivered") arr = arr.filter(p => p.status === "Delivered");
    return arr;
  }, [pos, poSearch, poFilter]);

  const filteredRS = useMemo(() => {
    if (!rsSearch) return restockLog;
    const lq = rsSearch.toLowerCase();
    return restockLog.filter(r => r.supplierName.toLowerCase().includes(lq) || r.id.toLowerCase().includes(lq) || r.items.some(i => i.name.toLowerCase().includes(lq)));
  }, [restockLog, rsSearch]);

  /* ── MARK DELIVERED ── */
  const markDelivered = (poId) => {
    const today = new Date().toISOString().split("T")[0];
    setPOs(prev => prev.map(p => p.id === poId ? { ...p, status: "Delivered", deliveredDate: today } : p));
    if (selectedPO?.id === poId) setSelectedPO(prev => ({ ...prev, status: "Delivered", deliveredDate: today }));
    fire("Order marked as delivered", `PO ${poId} is now complete`, "ok");
  };

  /* ── SUPPLIER PANEL ── */
  const SupplierPanel = ({ sup }) => {
    const relatedPOs = pos.filter(p => p.supplierId === sup.id).slice(0, 4);
    return (
      <div className="spm-detail-overlay" onClick={e => e.target === e.currentTarget && setSelectedSupplier(null)}>
        <div className="spm-detail-panel">
          <div className="spm-dp-hdr">
            <div className="spm-dp-av" style={{ background: supColor(sup.category) }}>{supInitials(sup.name)}</div>
            <div style={{ flex: 1 }}>
              <div className="spm-dp-name">{sup.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                <span style={{ fontSize: 10, fontWeight: 700, padding: "2px 9px", borderRadius: 100, background: supColor(sup.category) + "18", color: supColor(sup.category) }}>{sup.category}</span>
                <span className={`spm-sup-status ${sup.status.toLowerCase()}`}>{sup.status}</span>
              </div>
            </div>
            <button className="spm-dp-close" onClick={() => setSelectedSupplier(null)}><Ic n="x" s={14}/></button>
          </div>

          <div className="spm-dp-body">
            <div className="spm-dp-sec">
              <div className="spm-dp-sec-ttl">Contact Details</div>
              {[
                { ico: "hash", l: "Supplier ID", v: sup.id },
                { ico: "building2", l: "Contact Person", v: sup.contact },
                { ico: "mail", l: "Email", v: sup.email },
                { ico: "phone", l: "Phone", v: sup.phone },
                { ico: "mapPin", l: "Address", v: sup.address },
                { ico: "calendar", l: "Member Since", v: fmtDate(sup.joined) },
              ].map((r, i) => (
                <div className="spm-dp-row" key={i}>
                  <span className="spm-dp-row-l" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <Ic n={r.ico} s={12} c="var(--soft)"/>{r.l}
                  </span>
                  <span className="spm-dp-row-v">{r.v}</span>
                </div>
              ))}
            </div>

            <div className="spm-dp-sec">
              <div className="spm-dp-sec-ttl">Performance</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
                {[
                  { v: sup.totalOrders, l: "Total Orders" },
                  { v: fmtRs(sup.totalSpend).replace("Rs.", ""), l: "Total Spend" },
                  { v: `${sup.rating}/5`, l: "Rating" },
                ].map((m, i) => (
                  <div className="spm-sup-meta-item" key={i}>
                    <div className="spm-sup-meta-v" style={{ fontSize: 14 }}>{m.v}</div>
                    <div className="spm-sup-meta-l">{m.l}</div>
                  </div>
                ))}
              </div>
              <Stars v={sup.rating}/>
            </div>

            <div className="spm-dp-sec">
              <div className="spm-dp-sec-ttl">Specialties</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {sup.tags.map((t, i) => <span className="spm-sup-tag" key={i}>{t}</span>)}
              </div>
            </div>

            {sup.notes && (
              <div className="spm-dp-sec">
                <div className="spm-dp-sec-ttl">Notes</div>
                <div className="spm-dp-notes">{sup.notes}</div>
              </div>
            )}

            <div className="spm-dp-sec">
              <div className="spm-dp-sec-ttl">Purchase History</div>
              {relatedPOs.length === 0
                ? <div style={{ fontSize: 12, color: "var(--muted)", fontStyle: "italic" }}>No purchase orders found.</div>
                : (
                  <div className="spm-dp-history">
                    {relatedPOs.map((p, i) => (
                      <div className="spm-dp-hist-item" key={i}>
                        <div className="spm-dp-hist-id">{p.id}</div>
                        <div className="spm-dp-hist-info">
                          <div style={{ fontSize: 11, fontWeight: 700, color: "var(--navy)" }}>{p.items.length} item{p.items.length !== 1 ? "s" : ""}</div>
                          <div className="spm-dp-hist-date">{fmtDate(p.date)}</div>
                        </div>
                        <div className="spm-dp-hist-amt">{fmtRs(p.total)}</div>
                        <span className={`spm-dp-hist-status ${p.status.toLowerCase()}`}>{p.status}</span>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          </div>

          <div style={{ padding: "16px 24px", borderTop: "1px solid var(--grey)", display: "flex", gap: 10, flexShrink: 0 }}>
            <button className="spm-btn spm-btn-cancel" onClick={() => setSelectedSupplier(null)}>Close</button>
            <button className="spm-btn spm-btn-primary" onClick={() => { setSelectedSupplier(null); setShowCreatePO(true); }}>
              <Ic n="plus" s={14} c="white"/> New PO
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ── PO DETAIL PANEL ── */
  const POPanel = ({ po }) => {
    const steps = [
      { label: "Order Created", sub: fmtDate(po.date) + " · by " + po.createdBy, done: true },
      { label: "Processing", sub: "Order confirmed by supplier", done: true },
      { label: "In Transit", sub: po.status === "Delivered" ? "Package dispatched" : "Awaiting dispatch", done: po.status === "Delivered", active: po.status === "Pending" },
      { label: "Delivered", sub: po.status === "Delivered" ? fmtDate(po.deliveredDate) : `Expected: ${fmtDate(po.expectedDelivery)}`, done: po.status === "Delivered", active: false },
    ];
    return (
      <div className="spm-detail-overlay" onClick={e => e.target === e.currentTarget && setSelectedPO(null)}>
        <div className="spm-pod-panel">
          <div className="spm-pod-hdr">
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 14, fontWeight: 800, color: "var(--cyan-d)" }}>{po.id}</span>
                <span className={po.status === "Pending" ? "spm-po-status-pend" : "spm-po-status-del"}>{po.status}</span>
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "var(--navy)" }}>{po.supplierName}</div>
              <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Ordered: {fmtDate(po.date)}</div>
            </div>
            <button className="spm-dp-close" onClick={() => setSelectedPO(null)}><Ic n="x" s={14}/></button>
          </div>

          <div className="spm-pod-body">
            {/* Items */}
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "1.2px", textTransform: "uppercase", color: "var(--soft)", marginBottom: 10 }}>Order Items</div>
            <table className="spm-pod-items-table">
              <thead>
                <tr>
                  <th>Medicine</th><th>Qty</th><th>Unit</th><th style={{ textAlign: "right" }}>Price</th><th style={{ textAlign: "right" }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {po.items.map((item, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 700, color: "var(--navy)" }}>{item.name}</td>
                    <td style={{ fontFamily: "'JetBrains Mono',monospace", fontWeight: 700 }}>{item.qty}</td>
                    <td style={{ color: "var(--muted)" }}>{item.unit}</td>
                    <td style={{ textAlign: "right", color: "var(--muted)", fontFamily: "'JetBrains Mono',monospace" }}>Rs.{item.price}</td>
                    <td>Rs.{item.subtotal.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="spm-pod-total-row">
              <span className="spm-pod-total-l">Total Order Value</span>
              <span className="spm-pod-total-v">{fmtRs(po.total)}</span>
            </div>

            {/* Timeline */}
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "1.2px", textTransform: "uppercase", color: "var(--soft)", margin: "22px 0 12px" }}>Delivery Timeline</div>
            <div className="spm-pod-timeline">
              {steps.map((s, i) => (
                <div className="spm-pod-tl-item" key={i}>
                  <div className={`spm-pod-tl-dot ${s.done ? "done" : s.active ? "active" : "idle"}`}>
                    {s.done ? <Ic n="check" s={12} c="var(--ok)"/> : s.active ? <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--warn)", display: "block" }}/> : null}
                  </div>
                  <div className="spm-pod-tl-info">
                    <div className="spm-pod-tl-label" style={{ color: s.done ? "var(--navy)" : s.active ? "var(--warn)" : "var(--soft)" }}>{s.label}</div>
                    <div className="spm-pod-tl-sub">{s.sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Notes */}
            {po.notes && (
              <div style={{ marginTop: 20, background: "var(--light)", borderRadius: 11, padding: "12px 14px", fontSize: 12, color: "var(--muted)", fontStyle: "italic", lineHeight: 1.6 }}>
                📝 {po.notes}
              </div>
            )}
          </div>

          <div className="spm-pod-foot">
            <button className="spm-btn spm-btn-cancel" onClick={() => setSelectedPO(null)}>Close</button>
            {po.status === "Pending" && (
              <button className="spm-btn spm-btn-success" style={{ flex: 1, justifyContent: "center" }} onClick={() => { markDelivered(po.id); setSelectedPO(null); }}>
                <Ic n="check" s={14} c="white"/> Mark as Delivered
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  /* ── CREATE PO MODAL ── */
  const CreatePOModal = () => {
    const nextId = `PO-2026-0${43 + pos.length}`;
    const [form, setForm] = useState({
      supplierId: "",
      expectedDelivery: "",
      notes: "",
      createdBy: "Dr. Arjuna Perera",
    });
    const [items, setItems] = useState([{ name: "", qty: "", unit: "Box", price: "" }]);
    const [errors, setErrors] = useState({});

    const addItem = () => setItems(prev => [...prev, { name: "", qty: "", unit: "Box", price: "" }]);
    const removeItem = idx => setItems(prev => prev.filter((_, i) => i !== idx));
    const updateItem = (idx, field, val) => setItems(prev => prev.map((it, i) => i === idx ? { ...it, [field]: val } : it));
    const total = items.reduce((s, it) => s + (parseFloat(it.qty || 0) * parseFloat(it.price || 0)), 0);

    const submit = () => {
      const errs = {};
      if (!form.supplierId) errs.supplierId = "Select a supplier";
      if (!form.expectedDelivery) errs.expectedDelivery = "Set expected delivery";
      if (items.some(it => !it.name || !it.qty || !it.price)) errs.items = "Complete all item fields";
      if (Object.keys(errs).length) { setErrors(errs); return; }

      const sup = suppliers.find(s => s.id === form.supplierId);
      const newPO = {
        id: nextId,
        supplierId: form.supplierId,
        supplierName: sup?.name || "",
        date: new Date().toISOString().split("T")[0],
        expectedDelivery: form.expectedDelivery,
        status: "Pending",
        total: Math.round(total),
        items: items.map(it => ({ name: it.name, qty: parseInt(it.qty), unit: it.unit, price: parseFloat(it.price), subtotal: Math.round(parseFloat(it.qty) * parseFloat(it.price)) })),
        notes: form.notes,
        createdBy: form.createdBy,
      };
      setPOs(prev => [newPO, ...prev]);
      setShowCreatePO(false);
      fire("Purchase Order created!", `${nextId} is now Pending`, "ok");
    };

    return (
      <div className="spm-modal-ov" onClick={e => e.target === e.currentTarget && setShowCreatePO(false)}>
        <div className="spm-modal">
          <div className="spm-modal-hdr">
            <div>
              <div className="spm-modal-ttl">Create Purchase Order</div>
              <div className="spm-modal-sub">{nextId} · Status: Pending</div>
            </div>
            <button className="spm-modal-cls" onClick={() => setShowCreatePO(false)}><Ic n="x" s={14}/></button>
          </div>

          <div className="spm-modal-body">
            {/* Header info */}
            <div className="spm-modal-section">
              <div className="spm-modal-sec-ttl">Order Details</div>
              <div className="spm-form-row spm-form-row-2">
                <div className="spm-field">
                  <label className="spm-fl">Supplier *</label>
                  <select className={`spm-inp ${errors.supplierId ? "err" : ""}`} value={form.supplierId} onChange={e => setForm(p => ({ ...p, supplierId: e.target.value }))}>
                    <option value="">— Select Supplier —</option>
                    {suppliers.filter(s => s.status === "Active").map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                  {errors.supplierId && <div className="spm-err">{errors.supplierId}</div>}
                </div>
                <div className="spm-field">
                  <label className="spm-fl">Expected Delivery *</label>
                  <input className={`spm-inp ${errors.expectedDelivery ? "err" : ""}`} type="date" value={form.expectedDelivery} onChange={e => setForm(p => ({ ...p, expectedDelivery: e.target.value }))}/>
                  {errors.expectedDelivery && <div className="spm-err">{errors.expectedDelivery}</div>}
                </div>
              </div>
              <div className="spm-form-row spm-form-row-2">
                <div className="spm-field">
                  <label className="spm-fl">Created By</label>
                  <input className="spm-inp" value={form.createdBy} onChange={e => setForm(p => ({ ...p, createdBy: e.target.value }))}/>
                </div>
                <div className="spm-field">
                  <label className="spm-fl">Notes (optional)</label>
                  <input className="spm-inp" placeholder="Any special instructions…" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}/>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="spm-modal-section">
              <div className="spm-modal-sec-ttl">Order Items</div>
              <div style={{ border: "1.5px solid var(--grey)", borderRadius: 12, overflow: "hidden" }}>
                <div className="spm-po-items-hdr">
                  <div>Medicine</div><div>Qty</div><div>Unit Price (Rs.)</div><div style={{ textAlign: "right" }}>Subtotal</div><div/>
                </div>
                {items.map((it, idx) => (
                  <div className="spm-po-item-row" key={idx}>
                    <select className="spm-inp" style={{ padding: "8px 10px", fontSize: 12 }} value={it.name} onChange={e => updateItem(idx, "name", e.target.value)}>
                      <option value="">— Medicine —</option>
                      {MEDICINE_LIST.map(m => <option key={m}>{m}</option>)}
                    </select>
                    <input className="spm-inp" style={{ padding: "8px 10px", fontSize: 12 }} type="number" min="1" placeholder="Qty" value={it.qty} onChange={e => updateItem(idx, "qty", e.target.value)}/>
                    <input className="spm-inp" style={{ padding: "8px 10px", fontSize: 12 }} type="number" min="0" placeholder="Price" value={it.price} onChange={e => updateItem(idx, "price", e.target.value)}/>
                    <div className="spm-po-item-subtotal">
                      {it.qty && it.price ? `Rs.${Math.round(parseFloat(it.qty) * parseFloat(it.price)).toLocaleString()}` : "—"}
                    </div>
                    <button className="spm-remove-btn" onClick={() => items.length > 1 && removeItem(idx)} style={{ opacity: items.length === 1 ? .35 : 1 }}>
                      <Ic n="x" s={12}/>
                    </button>
                  </div>
                ))}
              </div>
              {errors.items && <div className="spm-err" style={{ marginTop: 6 }}>{errors.items}</div>}
              <button className="spm-add-item-btn" onClick={addItem}>
                <Ic n="plus" s={14} c="var(--cyan-d)"/> Add Item
              </button>
              {total > 0 && (
                <div className="spm-po-total-preview">
                  <span className="spm-po-total-preview-l">Total Order Value</span>
                  <span className="spm-po-total-preview-v">{fmtRs(Math.round(total))}</span>
                </div>
              )}
            </div>
          </div>

          <div className="spm-modal-foot">
            <button className="spm-btn spm-btn-cancel" onClick={() => setShowCreatePO(false)}>Cancel</button>
            <button className="spm-btn spm-btn-primary" onClick={submit}>
              <Ic n="check" s={14} c="white"/> Create Purchase Order
            </button>
          </div>
        </div>
      </div>
    );
  };

  /* ─── TAB CONTENT ──────────────────────────────────────── */

  const SuppliersTab = () => (
    <>
      <div className="spm-dir-toolbar">
        <div className="spm-search-wrap">
          <span className="spm-search-ic"><Ic n="search" s={13}/></span>
          <input className="spm-search-inp" placeholder="Search suppliers…" value={supSearch} onChange={e => setSupSearch(e.target.value)}/>
        </div>
        <select className="spm-sel" value={supFilter} onChange={e => setSupFilter(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select className="spm-sel" defaultValue="">
          <option value="">All Categories</option>
          <option>Pharmaceuticals</option>
          <option>Medical Supplies</option>
          <option>Imports</option>
          <option>Biologics</option>
        </select>
      </div>

      {filteredSuppliers.length === 0 ? (
        <div className="spm-empty"><div className="spm-empty-ico">🏢</div><div className="spm-empty-txt">No suppliers found</div><div className="spm-empty-sub">Try adjusting your search.</div></div>
      ) : (
        <div className="spm-sup-grid">
          {filteredSuppliers.map((sup, idx) => {
            const col = supColor(sup.category);
            return (
              <div className="spm-sup-card" key={sup.id} style={{ animationDelay: `${idx * 0.05}s`, borderTopColor: col }}
                onClick={() => setSelectedSupplier(sup)}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: col, borderRadius: "18px 18px 0 0" }}/>
                <span className={`spm-sup-status ${sup.status.toLowerCase()}`}>{sup.status}</span>

                <div className="spm-sup-card-hdr">
                  <div className="spm-sup-av" style={{ background: col }}>{supInitials(sup.name)}</div>
                  <div>
                    <div className="spm-sup-name">{sup.name}</div>
                    <span className="spm-sup-cat" style={{ background: col + "18", color: col }}>{sup.category}</span>
                    <div className="spm-sup-contact"><Ic n="building2" s={11} c="var(--soft)"/>{sup.contact}</div>
                  </div>
                </div>

                <div className="spm-sup-meta">
                  <div className="spm-sup-meta-item">
                    <div className="spm-sup-meta-v">{sup.totalOrders}</div>
                    <div className="spm-sup-meta-l">Orders</div>
                  </div>
                  <div className="spm-sup-meta-item">
                    <div className="spm-sup-meta-v" style={{ fontSize: 13 }}>{(sup.totalSpend / 1000000).toFixed(1)}M</div>
                    <div className="spm-sup-meta-l">Total Spend</div>
                  </div>
                </div>

                <Stars v={sup.rating}/>

                <div className="spm-sup-tags">
                  {sup.tags.map((t, i) => <span className="spm-sup-tag" key={i}>{t}</span>)}
                </div>

                <div className="spm-sup-footer">
                  <div className="spm-sup-last">Last order: {fmtDate(sup.lastOrder)}</div>
                  <div className="spm-sup-actions" onClick={e => e.stopPropagation()}>
                    <button className="spm-btn-sm spm-btn-sm-outline" onClick={() => setSelectedSupplier(sup)}>
                      <Ic n="eye" s={11}/> View
                    </button>
                    <button className="spm-btn-sm spm-btn-sm-primary" onClick={() => setShowCreatePO(true)}>
                      <Ic n="plus" s={11}/> PO
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );

  const POsTab = () => (
    <>
      <div className="spm-po-toolbar">
        <div className="spm-search-wrap" style={{ maxWidth: 280 }}>
          <span className="spm-search-ic"><Ic n="search" s={13}/></span>
          <input className="spm-search-inp" placeholder="Search PO ID or supplier…" value={poSearch} onChange={e => setPoSearch(e.target.value)}/>
        </div>
        <div className="spm-po-filter-btns">
          {["all", "pending", "delivered"].map(f => (
            <button key={f} className={`spm-po-filter-btn${poFilter === f ? " on" : ""}`} onClick={() => setPoFilter(f)}>
              {f === "all" ? "All" : f === "pending" ? `Pending (${pendingCount})` : "Delivered"}
            </button>
          ))}
        </div>
      </div>

      {filteredPOs.length === 0 ? (
        <div className="spm-empty"><div className="spm-empty-ico">📋</div><div className="spm-empty-txt">No purchase orders found</div><div className="spm-empty-sub">Try a different filter.</div></div>
      ) : (
        <div className="spm-po-list">
          {filteredPOs.map((po, idx) => (
            <div className="spm-po-row" key={po.id} style={{ animationDelay: `${idx * 0.04}s` }} onClick={() => setSelectedPO(po)}>
              <div className="spm-po-row-hdr">
                <span className="spm-po-id">{po.id}</span>
                <span className="spm-po-supplier">{po.supplierName}</span>
                <span className="spm-po-date">{fmtDate(po.date)}</span>
                <span className={po.status === "Pending" ? "spm-po-status-pend" : "spm-po-status-del"}>{po.status}</span>
              </div>

              <div className="spm-po-items-strip">
                {po.items.map((it, i) => (
                  <span className="spm-po-item-chip" key={i}>{it.name} × {it.qty}</span>
                ))}
              </div>

              <div className="spm-po-footer">
                <div className="spm-po-total">{fmtRs(po.total)}</div>
                <div className={`spm-po-delivery`}>
                  <Ic n="truck" s={12} c="var(--muted)"/>
                  {po.status === "Delivered"
                    ? `Delivered ${fmtDate(po.deliveredDate)}`
                    : `Expected ${fmtDate(po.expectedDelivery)}`}
                </div>
                <div className="spm-po-actions" onClick={e => e.stopPropagation()}>
                  <button className="spm-btn-sm spm-btn-sm-outline" onClick={() => setSelectedPO(po)}><Ic n="eye" s={11}/> Details</button>
                  {po.status === "Pending" && (
                    <button className="spm-btn-sm spm-btn-sm-primary" onClick={() => markDelivered(po.id)}>
                      <Ic n="check" s={11}/> Mark Delivered
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  const RestockTab = () => (
    <>
      <div className="spm-dir-toolbar">
        <div className="spm-search-wrap" style={{ maxWidth: 320 }}>
          <span className="spm-search-ic"><Ic n="search" s={13}/></span>
          <input className="spm-search-inp" placeholder="Search by medicine, supplier, log ID…" value={rsSearch} onChange={e => setRsSearch(e.target.value)}/>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>
          {filteredRS.length} restock event{filteredRS.length !== 1 ? "s" : ""}
        </div>
      </div>

      {filteredRS.length === 0 ? (
        <div className="spm-empty"><div className="spm-empty-ico">📦</div><div className="spm-empty-txt">No restock events found</div><div className="spm-empty-sub">Try adjusting your search.</div></div>
      ) : (
        <div className="spm-rs-list">
          {filteredRS.map((rs, idx) => (
            <div className="spm-rs-card" key={rs.id} style={{ animationDelay: `${idx * 0.05}s` }}>
              <div className="spm-rs-card-hdr">
                <span className="spm-rs-id">{rs.id}</span>
                <div style={{ flex: 1 }}>
                  <div className="spm-rs-supplier">{rs.supplierName}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3 }}>
                    <span className="spm-rs-date">{fmtDate(rs.date)}</span>
                    <span className="spm-rs-po">via {rs.poId}</span>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 10, color: "var(--soft)", marginBottom: 2 }}>Received by</div>
                  <div className="spm-rs-received" style={{ fontWeight: 700, color: "var(--navy)", fontSize: 12 }}>{rs.receivedBy}</div>
                </div>
              </div>

              <div className="spm-rs-items">
                {/* header */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 60px 60px 100px", gap: 12, padding: "6px 0 8px", fontSize: 9, fontWeight: 700, letterSpacing: ".8px", textTransform: "uppercase", color: "var(--soft)", borderBottom: "1px solid var(--grey)" }}>
                  <div>Medicine</div><div style={{ textAlign: "center" }}>Unit</div><div style={{ textAlign: "center" }}>Added</div><div style={{ textAlign: "right" }}>Stock Update</div>
                </div>
                {rs.items.map((it, i) => (
                  <div className="spm-rs-item-row" key={i}>
                    <div>
                      <div className="spm-rs-item-name">{it.name}</div>
                    </div>
                    <div className="spm-rs-item-unit" style={{ textAlign: "center" }}>{it.unit}</div>
                    <div className="spm-rs-qty">+{it.qty}</div>
                    <div className="spm-rs-stock-change">
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: "var(--muted)" }}>{it.prevStock}</span>
                      <span className="spm-rs-arrow">→</span>
                      <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, fontWeight: 700, color: "var(--ok)" }}>{it.newStock}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="spm-rs-card-footer">
                <span className="spm-rs-card-note">
                  {rs.notes || "No additional notes."}
                </span>
                <span className="spm-rs-total-items">{rs.items.length} item{rs.items.length !== 1 ? "s" : ""} restocked</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  /* ─── RENDER ─────────────────────────────────────────────── */
  return (
    <>
      <style>{CSS}</style>

      <div className="spm-app">
        {/* ─ SIDEBAR ─ */}
        <div className="spm-sb">
          <div className="spm-sb-logo">
            <Logo/>
            <div>
              <div className="spm-sb-logo-text">Medi<span>Predict</span></div>
              <div className="spm-sb-logo-sub">Supplier & Purchasing</div>
            </div>
          </div>

          <div className="spm-sb-nav">
            <div className="spm-sb-sec">PROCUREMENT</div>
            {[
              { id: "suppliers", label: "Supplier Directory", icon: "building2" },
              { id: "pos",       label: "Purchase Orders",   icon: "shoppingCart", badge: pendingCount > 0 ? pendingCount : null },
              { id: "restock",   label: "Restocking Log",   icon: "package" },
            ].map(n => (
              <button key={n.id} className={`spm-sb-item${tab === n.id ? " on" : ""}`} onClick={() => setTab(n.id)}>
                <span className="spm-sb-ico"><Ic n={n.icon} s={16} c="currentColor"/></span>
                {n.label}
                {n.badge && <span className="spm-sb-badge">{n.badge}</span>}
              </button>
            ))}
          </div>

          <div className="spm-sb-bot">
            <div className="spm-sb-stats">
              <div className="spm-sb-mini">
                <div className="spm-sb-mini-v">{activeSuppliers}</div>
                <div className="spm-sb-mini-l">Suppliers</div>
              </div>
              <div className="spm-sb-mini">
                <div className="spm-sb-mini-v" style={{ color: "var(--warn)" }}>{pendingCount}</div>
                <div className="spm-sb-mini-l">Pending</div>
              </div>
            </div>
            <div className="spm-sb-user">
              <div className="spm-sb-av">AP</div>
              <div>
                <div className="spm-sb-un">Dr. Arjuna Perera</div>
                <div className="spm-sb-ur">Administrator</div>
              </div>
            </div>
            <button className="spm-sb-logout">
              <Ic n="logOut" s={14} c="currentColor"/> Log Out
            </button>
          </div>
        </div>

        {/* ─ MAIN ─ */}
        <div className="spm-main">
          {/* TOPBAR */}
          <div className="spm-topbar">
            <div className="spm-tb-left">
              <div className="spm-bc">
                Supplier Management <span className="spm-bc-div">›</span>
                <b>{tab === "suppliers" ? "Supplier Directory" : tab === "pos" ? "Purchase Orders" : "Restocking Log"}</b>
              </div>
              <div className="spm-tb-divider"/>
              <div className="spm-tb-search">
                <span className="spm-tb-search-ic"><Ic n="search" s={13}/></span>
                <input placeholder="Quick search…" value={tab === "suppliers" ? supSearch : tab === "pos" ? poSearch : rsSearch}
                  onChange={e => tab === "suppliers" ? setSupSearch(e.target.value) : tab === "pos" ? setPoSearch(e.target.value) : setRsSearch(e.target.value)}/>
              </div>
            </div>
            <div className="spm-tb-right">
              <button className="spm-tb-btn spm-tb-btn-primary" onClick={() => setShowCreatePO(true)}>
                <Ic n="plus" s={13} c="white"/> New Purchase Order
              </button>
              <div className="spm-tb-notif">
                <Ic n="bell" s={15}/>
                {pendingCount > 0 && <div className="spm-tb-notif-dot"/>}
              </div>
              <div className="spm-tb-profile">
                <div className="spm-tb-av">AP</div>
                <div>
                  <div className="spm-tb-name">Dr. Arjuna</div>
                  <span className="spm-tb-role">Admin</span>
                </div>
                <Ic n="chevronD" s={12} c="var(--muted)"/>
              </div>
            </div>
          </div>

          {/* BODY */}
          <div className="spm-body">
            {/* KPI Strip */}
            <div className="spm-kpis fu">
              {[
                { ico: "🏢", v: activeSuppliers, l: "Active Suppliers", sub: `${suppliers.length - activeSuppliers} inactive`, chip: "ok", cd: "Active" },
                { ico: "📦", v: pendingCount, l: "Pending Orders", sub: "Awaiting delivery", chip: pendingCount > 0 ? "warn" : "ok", cd: pendingCount > 0 ? "Action needed" : "All clear" },
                { ico: "✅", v: deliveredPOs, l: "Delivered This Month", sub: "Feb 2026", chip: "ok", cd: "On time" },
                { ico: "💰", v: `Rs.${(totalSpend / 1000000).toFixed(1)}M`, l: "Total Procurement Spend", sub: "All-time", chip: "info", cd: "6 suppliers" },
              ].map((k, i) => (
                <div className="spm-kpi" key={i} style={{ animationDelay: `${i * 0.06}s` }}>
                  <div className="spm-kpi-top">
                    <div className="spm-kpi-ico" style={{ background: k.chip === "warn" ? "var(--warn-p)" : k.chip === "info" ? "var(--cyan-pale)" : "var(--ok-p)" }}>{k.ico}</div>
                    <span className={`spm-kpi-chip ${k.chip}`}>{k.cd}</span>
                  </div>
                  <div className="spm-kpi-v">{k.v}</div>
                  <div className="spm-kpi-l">{k.l}</div>
                  <div className="spm-kpi-sub">{k.sub}</div>
                </div>
              ))}
            </div>

            {/* Tab Bar */}
            <div className="spm-tabs fu1">
              {[
                { id: "suppliers", label: "Supplier Directory", icon: "building2" },
                { id: "pos",       label: "Purchase Orders",   icon: "shoppingCart", badge: pendingCount > 0 ? `${pendingCount} pending` : null, bClass: "pend" },
                { id: "restock",   label: "Restocking Log",   icon: "clipboardList" },
              ].map(t => (
                <button key={t.id} className={`spm-tab${tab === t.id ? " on" : ""}`} onClick={() => setTab(t.id)}>
                  <Ic n={t.icon} s={14} c="currentColor"/>
                  {t.label}
                  {t.badge && <span className={`spm-tab-badge ${t.bClass || ""}`}>{t.badge}</span>}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="fu2">
              {tab === "suppliers" && <SuppliersTab/>}
              {tab === "pos"       && <POsTab/>}
              {tab === "restock"   && <RestockTab/>}
            </div>
          </div>
        </div>
      </div>

      {/* ─ PANELS / MODALS ─ */}
      {selectedSupplier && <SupplierPanel sup={selectedSupplier}/>}
      {selectedPO       && <POPanel po={selectedPO}/>}
      {showCreatePO     && <CreatePOModal/>}

      {/* ─ TOAST ─ */}
      {toast && (
        <div className="spm-toast">
          <div className="spm-toast-ico" style={{ background: toast.type === "ok" ? "var(--ok-p)" : toast.type === "warn" ? "var(--warn-p)" : "var(--danger-p)" }}>
            <Ic n={toast.type === "ok" ? "check" : "alertTriangle"} s={15} c={toast.type === "ok" ? "var(--ok)" : toast.type === "warn" ? "var(--warn)" : "var(--danger)"}/>
          </div>
          <div>
            <div className="spm-toast-msg">{toast.msg}</div>
            {toast.sub && <div className="spm-toast-sub">{toast.sub}</div>}
          </div>
        </div>
      )}
    </>
  );
}
