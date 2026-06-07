import { useState, useMemo } from "react";

const SAMPLE_MEDICINES = [
  { id:1,  name:"Panadol 500mg",        category:"Analgesic",     price:45,   stock:320, expiry:"2026-08-15", sku:"MED-001", supplier:"PharmaCo",   unit:"Tablets",  desc:"Paracetamol 500mg for pain & fever relief" },
  { id:2,  name:"Amoxicillin 250mg",    category:"Antibiotic",    price:120,  stock:18,  expiry:"2025-12-01", sku:"MED-002", supplier:"MediSupply", unit:"Capsules", desc:"Broad-spectrum penicillin antibiotic" },
  { id:3,  name:"Vitamin C 1000mg",     category:"Supplement",    price:85,   stock:240, expiry:"2027-03-20", sku:"MED-003", supplier:"NutriPharm", unit:"Tablets",  desc:"Ascorbic acid immune support supplement" },
  { id:4,  name:"Omeprazole 20mg",      category:"Antacid",       price:95,   stock:5,   expiry:"2026-01-10", sku:"MED-004", supplier:"PharmaCo",   unit:"Capsules", desc:"Proton pump inhibitor for acid reflux" },
  { id:5,  name:"Metformin 500mg",      category:"Diabetic",      price:60,   stock:180, expiry:"2026-11-30", sku:"MED-005", supplier:"DiaCare",    unit:"Tablets",  desc:"First-line diabetes medication" },
  { id:6,  name:"Atorvastatin 10mg",    category:"Cardiac",       price:140,  stock:95,  expiry:"2026-06-22", sku:"MED-006", supplier:"HeartMeds",  unit:"Tablets",  desc:"Cholesterol-lowering statin" },
  { id:7,  name:"Cetirizine 10mg",      category:"Antihistamine", price:35,   stock:410, expiry:"2027-09-05", sku:"MED-007", supplier:"AllerCare",  unit:"Tablets",  desc:"Non-drowsy antihistamine for allergies" },
  { id:8,  name:"Ibuprofen 400mg",      category:"Analgesic",     price:55,   stock:12,  expiry:"2025-11-15", sku:"MED-008", supplier:"PharmaCo",   unit:"Tablets",  desc:"NSAID anti-inflammatory pain relief" },
  { id:9,  name:"Azithromycin 500mg",   category:"Antibiotic",    price:280,  stock:42,  expiry:"2026-04-18", sku:"MED-009", supplier:"MediSupply", unit:"Tablets",  desc:"Macrolide antibiotic for infections" },
  { id:10, name:"Zinc 50mg",            category:"Supplement",    price:70,   stock:155, expiry:"2027-01-28", sku:"MED-010", supplier:"NutriPharm", unit:"Tablets",  desc:"Zinc supplement for immune function" },
  { id:11, name:"Losartan 50mg",        category:"Cardiac",       price:110,  stock:78,  expiry:"2026-09-14", sku:"MED-011", supplier:"HeartMeds",  unit:"Tablets",  desc:"ARB for hypertension treatment" },
  { id:12, name:"Salbutamol Inhaler",   category:"Respiratory",   price:380,  stock:28,  expiry:"2026-03-07", sku:"MED-012", supplier:"BreathEasy", unit:"Inhaler",  desc:"Bronchodilator for asthma & COPD" },
  { id:13, name:"Diclofenac 50mg",      category:"Analgesic",     price:48,   stock:0,   expiry:"2026-07-19", sku:"MED-013", supplier:"PharmaCo",   unit:"Tablets",  desc:"NSAID for pain and inflammation" },
  { id:14, name:"Insulin Glargine",     category:"Diabetic",      price:1850, stock:22,  expiry:"2025-10-30", sku:"MED-014", supplier:"DiaCare",    unit:"Vial",     desc:"Long-acting basal insulin" },
  { id:15, name:"Multivitamin Complex", category:"Supplement",    price:195,  stock:63,  expiry:"2027-05-11", sku:"MED-015", supplier:"NutriPharm", unit:"Capsules", desc:"Complete daily multivitamin formula" },
  { id:16, name:"Levocetirizine 5mg",   category:"Antihistamine", price:42,   stock:290, expiry:"2027-02-14", sku:"MED-016", supplier:"AllerCare",  unit:"Tablets",  desc:"Antihistamine for chronic urticaria" },
];

const CATEGORIES = ["Analgesic","Antibiotic","Supplement","Antacid","Diabetic","Cardiac","Antihistamine","Respiratory"];
const SUPPLIERS  = ["PharmaCo","MediSupply","NutriPharm","DiaCare","HeartMeds","AllerCare","BreathEasy"];
const UNITS      = ["Tablets","Capsules","Syrup","Inhaler","Vial","Drops","Cream","Injection"];

const CAT_ICON = { Analgesic:"💊",Antibiotic:"🔬",Supplement:"🌿",Antacid:"🧪",Diabetic:"💉",Cardiac:"❤️",Antihistamine:"🌸",Respiratory:"🫁" };
const CAT_COLOR= { Analgesic:"#0a2a5e",Antibiotic:"#0097a7",Supplement:"#558b2f",Antacid:"#f59e0b",Diabetic:"#1565c0",Cardiac:"#c62828",Antihistamine:"#6a1b9a",Respiratory:"#00838f" };

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Sora',sans-serif;background:#f4f7fb;color:#0a2a5e}
input,button,select,textarea{font-family:'Sora',sans-serif}
input::placeholder,textarea::placeholder{color:#b0bec5}
:root{
  --navy:#0a2a5e;--navy-l:#0d3570;--navy-d:#071d42;
  --cyan:#00bcd4;--cyan-d:#0097a7;--cyan-pale:rgba(0,188,212,.10);
  --light:#f4f7fb;--grey:#e2e9f3;--muted:#5b7a9e;--soft:#8faabb;
  --ok:#43a047;--ok-pale:rgba(67,160,71,.10);
  --warn:#f59e0b;--warn-pale:rgba(245,158,11,.10);
  --danger:#e53935;--danger-pale:rgba(229,57,53,.10);
  --sh:0 4px 24px rgba(10,42,94,.09);--sh2:0 12px 40px rgba(10,42,94,.16);
}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideIn{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}
@keyframes pop{0%{transform:scale(.94);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
.fu{animation:fadeUp .38s ease both}.fu1{animation:fadeUp .38s .07s ease both}.fu2{animation:fadeUp .38s .14s ease both}
/* APP */
.mm-app{display:flex;min-height:100vh;background:var(--light)}
/* SIDEBAR */
.mm-sb{width:252px;flex-shrink:0;background:var(--navy-d);display:flex;flex-direction:column;position:fixed;inset:0 auto 0 0;z-index:100}
.mm-sb-logo{display:flex;align-items:center;gap:11px;padding:20px 22px 18px;border-bottom:1px solid rgba(255,255,255,.07)}
.mm-sb-logo-ico{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--navy),var(--cyan));display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0}
.mm-sb-logo-txt{font-size:14px;font-weight:800;color:#fff;line-height:1.2}
.mm-sb-logo-txt span{color:var(--cyan)}
.mm-sb-logo-sub{font-size:9px;color:rgba(255,255,255,.3);font-weight:500;letter-spacing:.5px;text-transform:uppercase;margin-top:1px}
.mm-sb-nav{flex:1;padding:16px 0;overflow-y:auto}
.mm-sb-sec{font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.22);padding:0 22px;margin:14px 0 5px}
.mm-sb-item{display:flex;align-items:center;gap:12px;padding:11px 22px;cursor:pointer;font-size:13px;font-weight:500;color:rgba(255,255,255,.5);transition:all .15s;position:relative;border:none;background:none;width:100%;text-align:left}
.mm-sb-item:hover{color:rgba(255,255,255,.9);background:rgba(255,255,255,.05)}
.mm-sb-item.on{color:#fff;background:rgba(0,188,212,.13)}
.mm-sb-item.on::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--cyan);border-radius:0 2px 2px 0}
.mm-sb-ico{width:18px;flex-shrink:0;display:flex;align-items:center;justify-content:center}
.mm-sb-bdg{margin-left:auto;background:var(--danger);color:#fff;font-size:9px;font-weight:700;padding:2px 6px;border-radius:100px;min-width:18px;text-align:center}
.mm-sb-bdg-ok{margin-left:auto;background:rgba(0,188,212,.2);color:var(--cyan);font-size:9px;font-weight:700;padding:2px 6px;border-radius:100px}
.mm-sb-bot{padding:14px 20px;border-top:1px solid rgba(255,255,255,.07)}
.mm-sb-stats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}
.mm-sb-mini{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:9px;padding:9px 11px;text-align:center}
.mm-sb-mini-v{font-size:16px;font-weight:900;color:#fff;font-family:'JetBrains Mono',monospace}
.mm-sb-mini-l{font-size:9px;color:rgba(255,255,255,.3);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-top:2px}
.mm-sb-user{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:10px;cursor:pointer;transition:background .15s}
.mm-sb-user:hover{background:rgba(255,255,255,.06)}
.mm-sb-av{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#0a2a5e,#0d3b7a);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff;flex-shrink:0;border:2px solid rgba(255,255,255,.15)}
.mm-sb-un{font-size:13px;font-weight:700;color:#fff;line-height:1.2}
.mm-sb-ur{font-size:10px;color:rgba(255,255,255,.35);font-weight:500}
/* MAIN */
.mm-main{margin-left:252px;flex:1;display:flex;flex-direction:column;min-height:100vh}
/* TOPBAR */
.mm-topbar{height:62px;background:#fff;border-bottom:1px solid var(--grey);display:flex;align-items:center;justify-content:space-between;padding:0 28px;position:sticky;top:0;z-index:50;box-shadow:0 2px 8px rgba(10,42,94,.05)}
.mm-tb-left{display:flex;align-items:center;gap:14px}
.mm-tb-bc{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)}
.mm-tb-bc span{color:var(--navy);font-weight:700;font-size:13px}
.mm-tb-sep{color:var(--grey);font-size:16px}
.mm-tb-srch{position:relative;width:230px}
.mm-tb-srch-ic{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.mm-tb-srch input{width:100%;padding:8px 14px 8px 33px;border:1.5px solid var(--grey);border-radius:9px;background:var(--light);font-size:13px;color:var(--navy);outline:none;transition:all .2s}
.mm-tb-srch input:focus{border-color:var(--navy);background:#fff}
.mm-tb-right{display:flex;align-items:center;gap:9px}
.mm-tb-btn{width:36px;height:36px;border-radius:9px;border:1px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .2s;position:relative;flex-shrink:0}
.mm-tb-btn:hover{border-color:var(--cyan);color:var(--navy)}
.mm-tb-dot{position:absolute;top:7px;right:7px;width:6px;height:6px;border-radius:50%;background:var(--danger);border:2px solid #fff}
.mm-tb-div{width:1px;height:24px;background:var(--grey)}
.mm-tb-profile{display:flex;align-items:center;gap:9px;padding:5px 12px;border-radius:10px;border:1px solid var(--grey);background:#fff;cursor:pointer;transition:all .2s}
.mm-tb-profile:hover{border-color:var(--cyan)}
.mm-tb-av{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#0a2a5e,#0d3b7a);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;flex-shrink:0}
.mm-tb-name{font-size:13px;font-weight:700;color:var(--navy);line-height:1.2}
.mm-tb-role{font-size:9px;font-weight:700;letter-spacing:.6px;padding:2px 7px;border-radius:100px;background:var(--cyan-pale);color:var(--cyan-d);text-transform:uppercase}
/* TABBAR */
.mm-tabs{background:#fff;border-bottom:2px solid var(--grey);padding:0 28px;display:flex;align-items:flex-end;gap:2px;position:sticky;top:62px;z-index:49}
.mm-tab{display:flex;align-items:center;gap:7px;padding:13px 18px 11px;font-size:13px;font-weight:600;color:var(--muted);cursor:pointer;border:none;background:none;border-bottom:2px solid transparent;margin-bottom:-2px;transition:all .18s;white-space:nowrap}
.mm-tab:hover{color:var(--navy)}
.mm-tab.on{color:var(--navy);font-weight:700;border-bottom-color:var(--cyan)}
.mm-tab-bdg{background:var(--danger);color:#fff;font-size:9px;font-weight:700;padding:2px 6px;border-radius:100px;min-width:18px;text-align:center}
.mm-tab-bdg.ok{background:var(--ok)}.mm-tab-bdg.warn{background:var(--warn)}
/* BODY */
.mm-body{padding:24px 28px;flex:1}
/* STATS */
.mm-stats{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:20px}
.mm-stat{background:#fff;border:1px solid var(--grey);border-radius:14px;padding:14px 16px;box-shadow:var(--sh);display:flex;align-items:center;gap:10px;transition:all .2s}
.mm-stat:hover{transform:translateY(-2px);box-shadow:var(--sh2)}
.mm-si{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:18px}
.mm-sv{font-size:20px;font-weight:900;color:var(--navy);line-height:1;font-family:'JetBrains Mono',monospace}
.mm-sl{font-size:10px;color:var(--soft);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-top:2px}
/* TOOLBAR */
.mm-toolbar{display:flex;align-items:center;gap:10px;margin-bottom:18px;flex-wrap:wrap}
.mm-sel{padding:9px 13px;border:1.5px solid var(--grey);border-radius:10px;background:#fff;color:var(--navy);font-size:13px;outline:none;cursor:pointer;transition:border .2s}
.mm-sel:focus{border-color:var(--navy)}
.view-tgl{display:flex;border:1.5px solid var(--grey);border-radius:10px;overflow:hidden}
.vt-btn{width:36px;height:36px;display:flex;align-items:center;justify-content:center;background:#fff;border:none;cursor:pointer;color:var(--soft);transition:all .18s}
.vt-btn.on{background:var(--navy);color:#fff}
.mm-add-btn{display:flex;align-items:center;gap:7px;padding:10px 18px;border-radius:10px;border:none;background:var(--navy);color:#fff;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s;white-space:nowrap;margin-left:auto}
.mm-add-btn:hover{background:var(--navy-l);transform:translateY(-1px)}
.mm-add-btn-sm{padding:8px 14px;font-size:12px}
/* GRID */
.med-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:15px}
.med-card{background:#fff;border:1.5px solid var(--grey);border-radius:18px;padding:20px;cursor:pointer;transition:all .22s;position:relative;overflow:hidden;animation:fadeUp .35s ease both}
.med-card:hover{transform:translateY(-3px);box-shadow:var(--sh2);border-color:rgba(0,188,212,.3)}
.med-card.active{border-color:var(--cyan);box-shadow:0 0 0 3px rgba(0,188,212,.15)}
.med-card-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px}
.med-icon{width:48px;height:48px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.med-card-acts{display:flex;gap:5px;opacity:0;transition:opacity .18s}
.med-card:hover .med-card-acts,.med-card.active .med-card-acts{opacity:1}
.med-act{width:26px;height:26px;border-radius:7px;border:1px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .15s}
.med-act.edit:hover{border-color:var(--cyan);color:var(--cyan-d);background:var(--cyan-pale)}
.med-act.del:hover{border-color:var(--danger);color:var(--danger);background:var(--danger-pale)}
.med-name{font-size:14px;font-weight:800;color:var(--navy);margin-bottom:3px;letter-spacing:-.01em;line-height:1.3}
.med-sku{font-size:10px;color:var(--soft);font-family:'JetBrains Mono',monospace;letter-spacing:.5px}
.med-cat-chip{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:100px;font-size:10px;font-weight:700;margin:7px 0 10px}
.med-info-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:5px}
.med-price{font-size:16px;font-weight:900;color:var(--navy);font-family:'JetBrains Mono',monospace}
.med-price span{font-size:11px;color:var(--muted);font-weight:400;font-family:'Sora',sans-serif}
.med-stock-badge{font-size:10px;font-weight:700;padding:3px 8px;border-radius:100px}
.msb-ok{background:rgba(67,160,71,.1);color:#43a047}.msb-low{background:rgba(245,158,11,.1);color:#f59e0b}.msb-out{background:rgba(229,57,53,.1);color:#e53935}
.med-divider{height:1px;background:var(--grey);margin:9px 0}
.med-meta{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--soft)}
.med-exp{display:flex;align-items:center;gap:4px;font-weight:600}
.exp-ok{color:var(--ok)}.exp-soon{color:var(--warn)}.exp-crit{color:var(--danger)}
/* TABLE */
.med-tw{background:#fff;border:1px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:var(--sh)}
.med-th{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;border-bottom:1px solid var(--grey)}
.med-tt{font-size:14px;font-weight:800;color:var(--navy)}
.med-tc{font-size:12px;color:var(--soft);font-weight:600}
.mm-table{width:100%;border-collapse:collapse}
.mm-table thead tr{border-bottom:1px solid var(--grey)}
.mm-table th{text-align:left;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--soft);padding:10px 18px;background:var(--light)}
.mm-table th:first-child{padding-left:22px}.mm-table th:last-child{padding-right:22px;text-align:right}
.mm-table td{padding:12px 18px;border-bottom:1px solid var(--grey);font-size:13px;vertical-align:middle}
.mm-table td:first-child{padding-left:22px}.mm-table td:last-child{padding-right:22px;text-align:right}
.mm-table tbody tr{transition:background .15s;cursor:pointer}
.mm-table tbody tr:hover{background:#f8fafc}
.mm-table tbody tr:last-child td{border-bottom:none}
.tmc{display:flex;align-items:center;gap:10px}
.tmi{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0}
.tmn{font-weight:700;color:var(--navy);font-size:13px}
.tms{font-size:10px;color:var(--soft);font-family:'JetBrains Mono',monospace;margin-top:1px}
.tcc{display:inline-flex;align-items:center;gap:3px;padding:3px 8px;border-radius:100px;font-size:10px;font-weight:700}
.tp{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:13px;color:var(--navy)}
.ts{font-family:'JetBrains Mono',monospace;font-weight:700;font-size:13px}
.ts.ok{color:var(--ok)}.ts.low{color:var(--warn)}.ts.out{color:var(--danger)}
.tab{display:flex;align-items:center;gap:5px;justify-content:flex-end}
.tab-btn{width:26px;height:26px;border-radius:7px;border:1px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .18s}
.tab-btn.e:hover{border-color:var(--cyan);color:var(--cyan-d);background:var(--cyan-pale)}
.tab-btn.d:hover{border-color:var(--danger);color:var(--danger);background:var(--danger-pale)}
/* DETAIL */
.mm-layout{display:grid;gap:16px}
.mm-layout.with-detail{grid-template-columns:1fr 300px}
.med-detail{background:#fff;border:1.5px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:var(--sh);animation:slideIn .22s ease;align-self:start;position:sticky;top:128px}
.mdb{height:76px;display:flex;align-items:center;padding:0 18px;gap:12px;position:relative;overflow:hidden}
.mdb-ico{font-size:24px;position:relative;z-index:1}
.mdb-name{font-size:15px;font-weight:900;color:#fff;position:relative;z-index:1;letter-spacing:-.02em}
.mdb-sku{font-size:10px;color:rgba(255,255,255,.5);position:relative;z-index:1;font-family:'JetBrains Mono',monospace}
.mdb-body{padding:16px 18px}
.mdr{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--grey);font-size:13px}
.mdr:last-child{border-bottom:none}
.mdk{color:var(--soft);font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.5px}
.mdv{color:var(--navy);font-weight:700;text-align:right}
.mda{display:flex;gap:7px;padding:13px 18px;border-top:1px solid var(--grey)}
.mda-btn{flex:1;padding:9px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all .18s}
.mda-edit{background:var(--navy);color:#fff;border:none}.mda-edit:hover{background:var(--navy-l)}
.mda-del{background:#fff;color:var(--danger);border:1.5px solid rgba(229,57,53,.3)}.mda-del:hover{background:var(--danger);color:#fff}
/* EXPIRY */
.exp-summary{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:18px}
.exp-tile{background:#fff;border:1.5px solid var(--grey);border-radius:13px;padding:14px;cursor:pointer;transition:all .2s;text-align:center}
.exp-tile:hover{transform:translateY(-2px);box-shadow:var(--sh2)}
.exp-tile.active{border-width:2px}
.exp-tile-v{font-size:26px;font-weight:900;font-family:'JetBrains Mono',monospace;line-height:1}
.exp-tile-l{font-size:10px;font-weight:600;color:var(--soft);margin-top:4px;text-transform:uppercase;letter-spacing:.5px}
.exp-list{background:#fff;border:1px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:var(--sh)}
.exp-row{display:grid;grid-template-columns:1fr auto auto auto;align-items:center;gap:14px;padding:13px 22px;border-bottom:1px solid var(--grey);transition:background .15s}
.exp-row:last-child{border-bottom:none}
.exp-row:hover{background:#f8fafc}
.exp-mi{display:flex;align-items:center;gap:10px}
.exp-pill{padding:4px 11px;border-radius:100px;font-size:11px;font-weight:700;font-family:'JetBrains Mono',monospace;white-space:nowrap}
.exp-bar-wrap{width:72px;height:5px;background:var(--grey);border-radius:3px;overflow:hidden}
.exp-bar-fill{height:100%;border-radius:3px;transition:width .4s ease}
/* ADD FORM */
.af-wrap{max-width:660px}
.af-card{background:#fff;border:1px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:var(--sh)}
.af-hdr{background:linear-gradient(135deg,var(--navy-d),var(--navy-l));padding:22px 26px;display:flex;align-items:center;gap:14px}
.af-hdr-ico{width:44px;height:44px;border-radius:13px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.af-hdr-ttl{font-size:18px;font-weight:900;color:#fff;letter-spacing:-.02em}
.af-hdr-sub{font-size:12px;color:rgba(255,255,255,.5);margin-top:3px}
.af-body{padding:22px 26px}
.mm-fg{display:grid;grid-template-columns:1fr 1fr;gap:15px}
.mm-fld{display:flex;flex-direction:column;gap:7px}
.mm-fld.full{grid-column:1/-1}
.mm-fl{font-size:10px;font-weight:700;color:var(--soft);letter-spacing:1.4px;text-transform:uppercase}
.mm-inp{width:100%;background:var(--light);border:1.5px solid var(--grey);border-radius:11px;padding:11px 14px;color:var(--navy);font-size:14px;outline:none;transition:all .2s}
.mm-inp:focus{border-color:var(--navy);background:#fff;box-shadow:0 0 0 3px rgba(10,42,94,.05)}
.mm-inp.err{border-color:var(--danger);background:#fff5f5}
.mm-inp-ta{resize:vertical;min-height:72px!important}
.mm-ferr{font-size:11px;color:var(--danger);margin-top:2px;font-weight:600}
.mm-dup{background:var(--warn-pale);border:1px solid rgba(245,158,11,.3);border-radius:9px;padding:8px 12px;font-size:12px;color:var(--warn);font-weight:600;display:flex;align-items:flex-start;gap:7px;margin-top:3px}
.af-foot{padding:16px 26px;border-top:1px solid var(--grey);display:flex;gap:10px}
.mm-btn-r{padding:10px 20px;border-radius:10px;border:1.5px solid var(--grey);background:#fff;color:var(--navy);font-size:13px;font-weight:600;cursor:pointer;transition:all .2s}
.mm-btn-r:hover{border-color:var(--navy)}
.mm-btn-s{flex:1;padding:11px;border-radius:10px;border:none;background:var(--navy);color:#fff;font-size:14px;font-weight:700;cursor:pointer;transition:all .2s}
.mm-btn-s:hover{background:var(--navy-l)}
/* ANALYTICS */
.an-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-bottom:18px}
.an-card{background:#fff;border:1px solid var(--grey);border-radius:16px;padding:20px;box-shadow:var(--sh)}
.an-ttl{font-size:11px;font-weight:700;color:var(--soft);text-transform:uppercase;letter-spacing:.6px;margin-bottom:14px}
.an-br{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.an-bl{font-size:12px;font-weight:600;color:var(--navy);width:86px;flex-shrink:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.an-bt{flex:1;height:6px;background:var(--grey);border-radius:4px;overflow:hidden}
.an-bf{height:100%;border-radius:4px;transition:width .6s ease}
.an-bv{font-size:11px;font-weight:700;color:var(--navy);font-family:'JetBrains Mono',monospace;width:28px;text-align:right;flex-shrink:0}
.an-dw{display:flex;align-items:center;gap:16px}
.an-leg{display:flex;flex-direction:column;gap:8px;flex:1}
.an-lr{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--navy);font-weight:600}
.an-ld{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.an-big{font-size:38px;font-weight:900;color:var(--navy);font-family:'JetBrains Mono',monospace;line-height:1}
.an-big-sub{font-size:12px;color:var(--muted);margin-top:5px}
/* MODAL */
.mm-ov{position:fixed;inset:0;background:rgba(10,27,60,.55);backdrop-filter:blur(5px);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px}
.mm-modal{background:#fff;border-radius:22px;width:100%;max-width:560px;box-shadow:0 28px 80px rgba(10,42,94,.28);animation:pop .22s ease;max-height:92vh;overflow-y:auto}
.mm-mh{display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid var(--grey);position:sticky;top:0;background:#fff;z-index:1;border-radius:22px 22px 0 0}
.mm-mt{font-size:17px;font-weight:900;color:var(--navy)}
.mm-ms{font-size:12px;color:var(--muted);margin-top:2px}
.mm-mc{width:30px;height:30px;border-radius:9px;border:1px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .2s}
.mm-mc:hover{border-color:var(--danger);color:var(--danger)}
.mm-mb{padding:20px 24px}
.mm-mf{display:flex;gap:10px;padding:16px 24px;border-top:1px solid var(--grey)}
.mm-bc{flex:1;padding:11px;border-radius:10px;border:1.5px solid var(--grey);background:#fff;color:var(--navy);font-size:14px;font-weight:600;cursor:pointer;transition:all .2s}
.mm-bc:hover{border-color:var(--navy)}
.mm-bok{flex:2;padding:11px;border-radius:10px;border:none;background:var(--navy);color:#fff;font-size:14px;font-weight:700;cursor:pointer;transition:all .2s}
.mm-bok:hover{background:var(--navy-l)}
.mm-bdel{background:var(--danger)!important}.mm-bdel:hover{background:#c62828!important}
/* TOAST */
.mm-toast{position:fixed;bottom:26px;right:26px;z-index:999;display:flex;align-items:center;gap:11px;background:#fff;border:1px solid var(--grey);border-radius:14px;padding:13px 17px;box-shadow:0 8px 32px rgba(10,42,94,.15);animation:slideIn .3s ease;min-width:260px}
.mm-ti{width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.mm-tm{font-size:13px;font-weight:700;color:var(--navy)}
.mm-ts{font-size:11px;color:var(--muted);margin-top:1px}
/* EMPTY */
.mm-empty{text-align:center;padding:52px 20px}
.mm-empty-ico{font-size:42px;margin-bottom:10px;opacity:.4}
.mm-empty-txt{font-size:14px;font-weight:700;color:var(--navy);margin-bottom:5px}
.mm-empty-sub{font-size:13px;color:var(--muted)}
`;

const ICONS={
  search:<><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  plus:<><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  edit:<><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
  trash:<><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></>,
  x:<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  check:<polyline points="20 6 9 17 4 12"/>,
  grid:<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
  list:<><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>,
  pill:<><path d="M10.5 20H4a2 2 0 01-2-2V6a2 2 0 012-2h3.5"/><path d="M13.5 4H20a2 2 0 012 2v12a2 2 0 01-2 2h-6.5"/><line x1="12" y1="4" x2="12" y2="20"/></>,
  calendar:<><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
  barChart:<><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
  bell:<><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></>,
  chevronD:<polyline points="6 9 12 15 18 9"/>,
  warn:<><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  home:<><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
  settings:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></>,
};
const Ic=({n,s=14,c="currentColor"})=>(
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>
);

const Logo=({size=30})=>(
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="lgN" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#0a2a5e"/><stop offset="100%" stopColor="#0d3b7a"/></linearGradient>
      <linearGradient id="lgS" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#c0cfe8"/><stop offset="50%" stopColor="#e8eef8"/><stop offset="100%" stopColor="#8899bb"/></linearGradient>
    </defs>
    <polygon points="50,4 93,27 93,73 50,96 7,73 7,27" fill="url(#lgS)"/>
    <polygon points="50,10 87,30 87,70 50,90 13,70 13,30" fill="url(#lgN)"/>
    <text x="50" y="66" textAnchor="middle" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="38" fill="white" opacity=".95">M</text>
  </svg>
);

const daysUntil=d=>Math.floor((new Date(d)-new Date())/86400000);
const fmtDate=d=>new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
const fmtPrice=v=>`Rs. ${Number(v).toLocaleString()}`;
const stockSt=s=>s===0?"out":s<20?"low":"ok";
const stockLbl=s=>s===0?"Out of Stock":s<20?"Low Stock":"In Stock";
const expCls=d=>{const n=daysUntil(d);return n<0?"exp-crit":n<60?"exp-soon":"exp-ok";};
const expLbl=d=>{const n=daysUntil(d);return n<0?`Expired ${Math.abs(n)}d ago`:n<30?`${n}d ⚠`:fmtDate(d);};
const catBg=cat=>`${CAT_COLOR[cat]||"#0a2a5e"}15`;

export default function MedicineManagement({user:propUser,medicines:propMeds,setMedicines:propSet}){
  const defUser={name:"Dr. Arjuna Perera",initials:"AP",role:"admin",email:"arjuna@medipro.lk",color:"#0a2a5e"};
  const user=propUser??defUser;
  const [localMeds,setLocalMeds]=useState(SAMPLE_MEDICINES);
  const meds=propMeds??localMeds;
  const setMeds=propSet??setLocalMeds;

  const [tab,setTab]=useState("catalog");
  const [view,setView]=useState("grid");
  const [q,setQ]=useState("");
  const [catF,setCatF]=useState("all");
  const [sortBy,setSort]=useState("name");
  const [sel,setSel]=useState(null);
  const [expF,setExpF]=useState("all");
  const [modal,setModal]=useState(null);
  const [form,setForm]=useState({});
  const [fErrs,setFErrs]=useState({});
  const [toast,setToast]=useState(null);
  const [addForm,setAddForm]=useState({name:"",category:"Analgesic",price:"",stock:"",expiry:"",sku:"",supplier:"PharmaCo",unit:"Tablets",desc:""});
  const [aErrs,setAErrs]=useState({});
  const [addDone,setAddDone]=useState(false);

  const fire=(msg,sub="",type="ok")=>{setToast({msg,sub,type});setTimeout(()=>setToast(null),3000);};

  const stats=useMemo(()=>({
    total:meds.length,
    inStock:meds.filter(m=>m.stock>20).length,
    lowStock:meds.filter(m=>m.stock>0&&m.stock<=20).length,
    outStock:meds.filter(m=>m.stock===0).length,
    expiring:meds.filter(m=>daysUntil(m.expiry)<60&&daysUntil(m.expiry)>=0).length,
  }),[meds]);

  const displayed=useMemo(()=>{
    let list=[...meds];
    const lq=q.toLowerCase();
    if(q)list=list.filter(m=>m.name.toLowerCase().includes(lq)||m.sku.toLowerCase().includes(lq)||m.category.toLowerCase().includes(lq)||m.supplier.toLowerCase().includes(lq));
    if(catF!=="all")list=list.filter(m=>m.category===catF);
    list.sort((a,b)=>{
      if(sortBy==="name")return a.name.localeCompare(b.name);
      if(sortBy==="price")return b.price-a.price;
      if(sortBy==="stock")return a.stock-b.stock;
      if(sortBy==="expiry")return new Date(a.expiry)-new Date(b.expiry);
      if(sortBy==="category")return a.category.localeCompare(b.category);
      return 0;
    });
    return list;
  },[meds,q,catF,sortBy]);

  const expGrps=useMemo(()=>{
    const all=[...meds].sort((a,b)=>new Date(a.expiry)-new Date(b.expiry));
    return{
      expired:all.filter(m=>daysUntil(m.expiry)<0),
      critical:all.filter(m=>{const d=daysUntil(m.expiry);return d>=0&&d<30;}),
      soon:all.filter(m=>{const d=daysUntil(m.expiry);return d>=30&&d<90;}),
      safe:all.filter(m=>daysUntil(m.expiry)>=90),
    };
  },[meds]);

  const openAdd=()=>{setForm({name:"",category:"Analgesic",price:"",stock:"",expiry:"",sku:"",supplier:"PharmaCo",unit:"Tablets",desc:""});setFErrs({});setModal({type:"add"});};
  const openEdit=(m,e)=>{e?.stopPropagation();setForm({...m,price:String(m.price),stock:String(m.stock)});setFErrs({});setModal({type:"edit",data:m});};
  const openDel=(m,e)=>{e?.stopPropagation();setModal({type:"delete",data:m});};

  const validate=(f,editId=null)=>{
    const e={};
    if(!f.name?.trim())e.name="Name required";
    if(!f.price||isNaN(f.price)||+f.price<=0)e.price="Valid price required";
    if(!f.stock||isNaN(f.stock)||+f.stock<0)e.stock="Valid stock required";
    if(!f.expiry)e.expiry="Expiry required";
    if(!f.sku?.trim())e.sku="SKU required";
    if(meds.find(m=>m.name.toLowerCase()===f.name?.toLowerCase().trim()&&m.id!==editId))e.name="Name already exists";
    if(meds.find(m=>m.sku.toLowerCase()===f.sku?.toLowerCase().trim()&&m.id!==editId))e.sku="SKU in use";
    return e;
  };

  const handleSave=()=>{
    const e=validate(form,modal?.data?.id);setFErrs(e);
    if(Object.keys(e).length)return;
    const entry={...form,price:+form.price,stock:+form.stock,name:form.name.trim(),sku:form.sku.trim()};
    if(modal.type==="add"){const nm={...entry,id:Date.now()};setMeds(p=>[nm,...p]);setSel(nm);fire("Medicine added",`${entry.name} added to catalog`);}
    else{const upd={...modal.data,...entry};setMeds(p=>p.map(m=>m.id===modal.data.id?upd:m));if(sel?.id===modal.data.id)setSel(upd);fire("Medicine updated",`${entry.name} saved`);}
    setModal(null);
  };

  const handleDel=()=>{
    setMeds(p=>p.filter(m=>m.id!==modal.data.id));
    if(sel?.id===modal.data.id)setSel(null);
    fire(`${modal.data.name} deleted`,"Removed from catalog","err");
    setModal(null);
  };

  const submitAdd=()=>{
    const e=validate(addForm);setAErrs(e);
    if(Object.keys(e).length)return;
    const nm={...addForm,id:Date.now(),price:+addForm.price,stock:+addForm.stock};
    setMeds(p=>[nm,...p]);setAddDone(true);fire("Medicine added!",`${addForm.name} is in the catalog`);
    setTimeout(()=>{setAddForm({name:"",category:"Analgesic",price:"",stock:"",expiry:"",sku:"",supplier:"PharmaCo",unit:"Tablets",desc:""});setAErrs({});setAddDone(false);},1800);
  };

  /* FIELD HELPER for inline add form */
  // render a single field, generic enough to be used both in the inline add form and the add‑modal
  // callers now pass the actual form object and setters explicitly instead of relying on defaults
  const AF=(key,label,type="text",ph="",full=false,fObj,setFObj,errs,setErrs)=>(
    <div className={`mm-fld${full?" full":""}`}>
      <label className="mm-fl" htmlFor={key}>{label}</label>
      <input
        id={key}
        name={key}
        className={`mm-inp${errs[key]?" err":""}`}
        type={type}
        placeholder={ph}
        value={fObj[key]||""}
        onChange={e=>{setFObj(p=>({...p,[key]:e.target.value}));setErrs(p=>({...p,[key]:""}));}}
      />
      {errs[key]&&<span className="mm-ferr">⚠ {errs[key]}</span>}
      {key==="name"&&fObj.name&&!errs.name&&(()=>{const dup=meds.find(m=>m.name.toLowerCase()===fObj.name.toLowerCase().trim()&&m.id!==modal?.data?.id);return dup?<div className="mm-dup"><Ic n="warn" s={13} c="var(--warn)"/>"{dup.name}" already exists</div>:null;})()}
      {key==="sku"&&fObj.sku&&!errs.sku&&(()=>{const dup=meds.find(m=>m.sku.toLowerCase()===fObj.sku.toLowerCase().trim()&&m.id!==modal?.data?.id);return dup?<div className="mm-dup"><Ic n="warn" s={13} c="var(--warn)"/>SKU belongs to {dup.name}</div>:null;})()}
    </div>
  );

  /* MODAL FIELD HELPER */
  const MF=(key,label,type="text",ph="",full=false)=>AF(key,label,type,ph,full,form,setForm,fErrs,setFErrs);

  /* ——— SIDEBAR ——— */
  const Sidebar=()=>{
    const alertCount=expGrps.expired.length+expGrps.critical.length+stats.lowStock+stats.outStock;
    return(
      <div className="mm-sb">
        <div className="mm-sb-logo">
          <Logo size={30}/>
          <div>
            <div className="mm-sb-logo-txt">Medi<span>Predict</span></div>
            <div className="mm-sb-logo-sub">Medicine Module</div>
          </div>
        </div>
        <div className="mm-sb-nav">
          <div className="mm-sb-sec">MEDICINES</div>
          {[
            {id:"catalog",  label:"Medicine Catalog", icon:"pill",     badge:null,         badgeOk:meds.length},
            {id:"add",      label:"Add Medicine",      icon:"plus",     badge:null},
            {id:"expiring", label:"Expiry Tracker",    icon:"calendar", badge:expGrps.expired.length+expGrps.critical.length},
          ].map(n=>(
            <button key={n.id} className={`mm-sb-item${tab===n.id?" on":""}`} onClick={()=>{setTab(n.id);setSel(null);}}>
              <span className="mm-sb-ico"><Ic n={n.icon} s={16} c="currentColor"/></span>
              {n.label}
              {n.badge>0&&<span className="mm-sb-bdg">{n.badge}</span>}
              {n.badgeOk!=null&&<span className="mm-sb-bdg-ok">{n.badgeOk}</span>}
            </button>
          ))}
          <div className="mm-sb-sec">REPORTS</div>
          <button className={`mm-sb-item${tab==="analytics"?" on":""}`} onClick={()=>{setTab("analytics");setSel(null);}}>
            <span className="mm-sb-ico"><Ic n="barChart" s={16} c="currentColor"/></span>Analytics
          </button>
          <div className="mm-sb-sec">SYSTEM</div>
          <button className="mm-sb-item"><span className="mm-sb-ico"><Ic n="home" s={16}/></span>Back to Dashboard</button>
          <button className="mm-sb-item"><span className="mm-sb-ico"><Ic n="settings" s={16}/></span>Settings</button>
        </div>
        <div className="mm-sb-bot">
          <div className="mm-sb-stats">
            <div className="mm-sb-mini"><div className="mm-sb-mini-v">{stats.total}</div><div className="mm-sb-mini-l">Total</div></div>
            <div className="mm-sb-mini"><div className="mm-sb-mini-v" style={{color:alertCount>0?"var(--warn)":"var(--ok)"}}>{alertCount}</div><div className="mm-sb-mini-l">Alerts</div></div>
          </div>
          <div className="mm-sb-user">
            <div className="mm-sb-av" style={user.color?{background:`linear-gradient(135deg,${user.color},#0d3b7a)`}:{}}>{user.initials}</div>
            <div>
              <div className="mm-sb-un">{user.name.split(" ").slice(0,2).join(" ")}</div>
              <div className="mm-sb-ur">{user.role==="admin"?"Administrator":"Staff Member"}</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /* ——— TOPBAR ——— */
  const Topbar=()=>{
    const labels={catalog:"Medicine Catalog",add:"Add Medicine",expiring:"Expiry Tracker",analytics:"Analytics"};
    return(
      <div className="mm-topbar">
        <div className="mm-tb-left">
          <div className="mm-tb-bc">
            Medicine Management
            <span className="mm-tb-sep">›</span>
            <span>{labels[tab]||"Catalog"}</span>
          </div>
          <div className="mm-tb-div"/>
          <div className="mm-tb-srch">
            <span className="mm-tb-srch-ic"><Ic n="search" s={13}/></span>
            <input placeholder="Search medicines…" value={q} onChange={e=>setQ(e.target.value)}/>
          </div>
        </div>
        <div className="mm-tb-right">
          <div className="mm-tb-btn">
            <Ic n="bell" s={16}/>
            {(stats.lowStock+stats.outStock+expGrps.critical.length)>0&&<div className="mm-tb-dot"/>}
          </div>
          <button className="mm-add-btn mm-add-btn-sm" onClick={openAdd}>
            <Ic n="plus" s={13} c="white"/>Add Medicine
          </button>
          <div className="mm-tb-div"/>
          <div className="mm-tb-profile">
            <div className="mm-tb-av" style={user.color?{background:`linear-gradient(135deg,${user.color},#0d3b7a)`}:{}}>{user.initials}</div>
            <div>
              <div className="mm-tb-name">{user.name.split(" ").slice(0,2).join(" ")}</div>
              <span className="mm-tb-role">{user.role}</span>
            </div>
            <Ic n="chevronD" s={12} c="var(--muted)"/>
          </div>
        </div>
      </div>
    );
  };

  /* ——— TABBAR ——— */
  const TabBar=()=>(
    <div className="mm-tabs">
      {[
        {id:"catalog",   label:"Medicine Catalog",  icon:"pill",     badge:meds.length, bdgCls:"ok"},
        {id:"add",       label:"Add Medicine",       icon:"plus",     badge:null},
        {id:"expiring",  label:"Expiry Tracker",     icon:"calendar", badge:expGrps.expired.length+expGrps.critical.length, bdgCls:""},
        {id:"analytics", label:"Analytics",          icon:"barChart", badge:null},
      ].map(t=>(
        <button key={t.id} className={`mm-tab${tab===t.id?" on":""}`} onClick={()=>{setTab(t.id);setSel(null);}}>
          <Ic n={t.icon} s={14} c="currentColor"/>
          {t.label}
          {t.badge>0&&<span className={`mm-tab-bdg ${t.bdgCls||""}`}>{t.badge}</span>}
        </button>
      ))}
    </div>
  );

  /* ——— MED CARD ——— */
  const MedCard=({m,idx})=>{
    const ss=stockSt(m.stock);
    return(
      <div className={`med-card${sel?.id===m.id?" active":""}`} style={{animationDelay:`${idx*.04}s`}} onClick={()=>setSel(sel?.id===m.id?null:m)}>
        <div className="med-card-top">
          <div className="med-icon" style={{background:catBg(m.category)}}>{CAT_ICON[m.category]||"💊"}</div>
          <div className="med-card-acts">
            <button className="med-act edit" onClick={e=>openEdit(m,e)}><Ic n="edit" s={12}/></button>
            <button className="med-act del"  onClick={e=>openDel(m,e)}><Ic n="trash" s={12}/></button>
          </div>
        </div>
        <div className="med-name">{m.name}</div>
        <div className="med-sku">{m.sku}</div>
        <span className="med-cat-chip" style={{background:catBg(m.category),color:CAT_COLOR[m.category]||"#0a2a5e"}}>
          {CAT_ICON[m.category]} {m.category}
        </span>
        <div className="med-info-row">
          <div className="med-price">{fmtPrice(m.price)}<span>/{m.unit}</span></div>
          <span className={`med-stock-badge ${ss==="ok"?"msb-ok":ss==="low"?"msb-low":"msb-out"}`}>{stockLbl(m.stock)}</span>
        </div>
        <div className="med-divider"/>
        <div className="med-meta">
          <span>Stock: <strong style={{fontFamily:"'JetBrains Mono',monospace"}}>{m.stock}</strong></span>
          <span className={`med-exp ${expCls(m.expiry)}`}>{expLbl(m.expiry)}</span>
        </div>
      </div>
    );
  };

  /* ——— DETAIL PANEL ——— */
  const Detail=({m})=>{
    const ss=stockSt(m.stock);const days=daysUntil(m.expiry);
    return(
      <div className="med-detail">
        <div className="mdb" style={{background:`linear-gradient(135deg,${CAT_COLOR[m.category]||"#0a2a5e"},#0d3b7a)`}}>
          <span className="mdb-ico">{CAT_ICON[m.category]||"💊"}</span>
          <div><div className="mdb-name">{m.name}</div><div className="mdb-sku">{m.sku}</div></div>
        </div>
        <div className="mdb-body">
          {m.desc&&<p style={{fontSize:12,color:"var(--muted)",lineHeight:1.6,marginBottom:11,paddingBottom:11,borderBottom:"1px solid var(--grey)"}}>{m.desc}</p>}
          {[["Category",m.category],["Unit",m.unit],["Price",fmtPrice(m.price)],["Stock",`${m.stock} ${m.unit}`],
            ["Status",stockLbl(m.stock)],["Expiry",fmtDate(m.expiry)],
            ["Days Left",days<0?`Expired ${Math.abs(days)}d ago`:`${days} days`],["Supplier",m.supplier]
          ].map(([k,v])=>(
            <div className="mdr" key={k}>
              <span className="mdk">{k}</span>
              <span className="mdv" style={{color:k==="Status"?(ss==="ok"?"var(--ok)":ss==="low"?"var(--warn)":"var(--danger)"):k==="Days Left"&&days<0?"var(--danger)":k==="Days Left"&&days<60?"var(--warn)":undefined}}>{v}</span>
            </div>
          ))}
        </div>
        <div className="mda">
          <button className="mda-btn mda-edit" onClick={()=>openEdit(m)}><Ic n="edit" s={13} c="white"/>Edit</button>
          <button className="mda-btn mda-del" onClick={()=>openDel(m)}><Ic n="trash" s={13} c="currentColor"/>Delete</button>
        </div>
      </div>
    );
  };

  /* ——— CATALOG TAB ——— */
  const CatalogTab=()=>(
    <div>
      <div className="mm-stats fu">
        {[{ico:"💊",v:stats.total,l:"Total Medicines",bg:"rgba(10,42,94,.07)"},{ico:"✅",v:stats.inStock,l:"In Stock",bg:"var(--ok-pale)"},{ico:"⚠️",v:stats.lowStock,l:"Low Stock",bg:"var(--warn-pale)"},{ico:"❌",v:stats.outStock,l:"Out of Stock",bg:"var(--danger-pale)"},{ico:"📅",v:stats.expiring,l:"Expiring <60d",bg:"rgba(106,27,154,.07)"}].map(s=>(
          <div className="mm-stat" key={s.l}>
            <div className="mm-si" style={{background:s.bg}}>{s.ico}</div>
            <div><div className="mm-sv">{s.v}</div><div className="mm-sl">{s.l}</div></div>
          </div>
        ))}
      </div>
      <div className="mm-toolbar fu1">
        <select className="mm-sel" value={catF} onChange={e=>setCatF(e.target.value)}>
          <option value="all">All Categories</option>
          {CATEGORIES.map(c=><option key={c}>{c}</option>)}
        </select>
        <select className="mm-sel" value={sortBy} onChange={e=>setSort(e.target.value)}>
          <option value="name">Sort: Name A–Z</option>
          <option value="price">Sort: Price ↓</option>
          <option value="stock">Sort: Stock ↑</option>
          <option value="expiry">Sort: Expiry</option>
          <option value="category">Sort: Category</option>
        </select>
        <div className="view-tgl">
          <button className={`vt-btn${view==="grid"?" on":""}`} onClick={()=>setView("grid")} title="Grid"><Ic n="grid" s={14}/></button>
          <button className={`vt-btn${view==="list"?" on":""}`} onClick={()=>setView("list")} title="List"><Ic n="list" s={14}/></button>
        </div>
        <button className="mm-add-btn" onClick={openAdd}><Ic n="plus" s={14} c="white"/>Add Medicine</button>
      </div>
      <div className={`mm-layout${sel?" with-detail":""} fu2`}>
        <div>
          {displayed.length===0&&<div className="mm-empty"><div className="mm-empty-ico">🔍</div><div className="mm-empty-txt">No medicines found</div><div className="mm-empty-sub">Adjust your search or filters.</div></div>}
          {view==="grid"&&displayed.length>0&&<div className="med-grid">{displayed.map((m,i)=><MedCard key={m.id} m={m} idx={i}/>)}</div>}
          {view==="list"&&displayed.length>0&&(
            <div className="med-tw">
              <div className="med-th"><div className="med-tt">Medicine Catalog</div><div className="med-tc">{displayed.length} of {meds.length}</div></div>
              <table className="mm-table">
                <thead><tr><th>Medicine</th><th>Category</th><th>Price</th><th>Stock</th><th>Expiry</th><th>Supplier</th><th>Actions</th></tr></thead>
                <tbody>
                  {displayed.map(m=>(
                    <tr key={m.id} onClick={()=>setSel(sel?.id===m.id?null:m)}>
                      <td><div className="tmc"><div className="tmi" style={{background:catBg(m.category)}}>{CAT_ICON[m.category]}</div><div><div className="tmn">{m.name}</div><div className="tms">{m.sku}</div></div></div></td>
                      <td><span className="tcc" style={{background:catBg(m.category),color:CAT_COLOR[m.category]}}>{m.category}</span></td>
                      <td><span className="tp">{fmtPrice(m.price)}</span></td>
                      <td><span className={`ts ${stockSt(m.stock)}`}>{m.stock} <span style={{fontWeight:400,fontSize:11,color:"var(--soft)"}}>{m.unit}</span></span></td>
                      <td><span className={expCls(m.expiry)} style={{fontSize:12,fontWeight:600}}>{expLbl(m.expiry)}</span></td>
                      <td style={{fontSize:12,color:"var(--muted)"}}>{m.supplier}</td>
                      <td><div className="tab"><button className="tab-btn e" onClick={e=>openEdit(m,e)}><Ic n="edit" s={12}/></button><button className="tab-btn d" onClick={e=>openDel(m,e)}><Ic n="trash" s={12}/></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {sel&&<Detail m={sel}/>}
      </div>
    </div>
  );

  /* ——— ADD TAB ——— */
  // moved outside of the parent component to avoid accidental unmounts/re‑definitions on each render
  // props are the pieces of state that AddTab needs
  
  
  const AddTab=({addDone,addForm,setAddForm,aErrs,setAErrs,submitAdd})=>{
    // the duplicate‑checking logic is still referencing `meds` and `modal` via props
    const dupChecker=(field,val)=>{
      if(field!="name" && field!="sku") return null;
      const dup=meds.find(m=>m[field].toLowerCase()===val.toLowerCase().trim());
      if(!dup) return null;
      if(field==="name") return <div className="mm-dup"><Ic n="warn" s={13} c="var(--warn)"/>"{dup.name}" already exists</div>;
      return <div className="mm-dup"><Ic n="warn" s={13} c="var(--warn)"/>SKU belongs to {dup.name}</div>;
    };

    return(
      <div className="af-wrap fu">
        {addDone&&<div style={{background:"var(--ok-pale)",border:"1px solid rgba(67,160,71,.25)",borderRadius:13,padding:"13px 16px",marginBottom:16,display:"flex",alignItems:"center",gap:11,animation:"fadeUp .3s ease"}}><span style={{fontSize:22}}>✅</span><div><div style={{fontWeight:700,color:"var(--navy)"}}>Medicine added successfully!</div><div style={{fontSize:12,color:"var(--muted)"}}>Now visible in the catalog.</div></div></div>}
        <div className="af-card">
          <div className="af-hdr">
            <div className="af-hdr-ico">💊</div>
            <div><div className="af-hdr-ttl">Add New Medicine</div><div className="af-hdr-sub">Fill in details. Duplicate names & SKUs are blocked automatically.</div></div>
          </div>
          <div className="af-body">
            <div className="mm-fg">
              {AF("name","Medicine Name *","text","e.g. Panadol 500mg",true,addForm,setAddForm,aErrs,setAErrs)}
              <div className="mm-fld"><label className="mm-fl">Category *</label><select className="mm-inp" value={addForm.category} onChange={e=>setAddForm(p=>({...p,category:e.target.value}))}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
              <div className="mm-fld"><label className="mm-fl">Unit *</label><select className="mm-inp" value={addForm.unit} onChange={e=>setAddForm(p=>({...p,unit:e.target.value}))}>{UNITS.map(u=><option key={u}>{u}</option>)}</select></div>
              {AF("price","Price (Rs.) *","number","0.00",false,addForm,setAddForm,aErrs,setAErrs)}
              {AF("stock","Stock Quantity *","number","0",false,addForm,setAddForm,aErrs,setAErrs)}
              {AF("expiry","Expiry Date *","date",false,addForm,setAddForm,aErrs,setAErrs)}
              {AF("sku","SKU / Barcode *","text","e.g. MED-017",false,addForm,setAddForm,aErrs,setAErrs)}
              <div className="mm-fld"><label className="mm-fl">Supplier</label><select className="mm-inp" value={addForm.supplier} onChange={e=>setAddForm(p=>({...p,supplier:e.target.value}))}>{SUPPLIERS.map(s=><option key={s}>{s}</option>)}</select></div>
              <div className="mm-fld full"><label className="mm-fl">Description (optional)</label><textarea className="mm-inp mm-inp-ta" placeholder="Brief description…" value={addForm.desc||""} onChange={e=>setAddForm(p=>({...p,desc:e.target.value}))}/></div>
            </div>
          </div>
          <div className="af-foot">
            <button className="mm-btn-r" onClick={()=>{setAddForm({name:"",category:"Analgesic",price:"",stock:"",expiry:"",sku:"",supplier:"PharmaCo",unit:"Tablets",desc:""});setAErrs({});}}>Clear Form</button>
            <button className="mm-btn-s" onClick={submitAdd}>➕ Add Medicine to Catalog</button>
          </div>
        </div>
      </div>
    );
  }

  /* ——— EXPIRY TAB ——— */
  const ExpiryTab=()=>{
    const tiles=[
      {id:"all",color:"var(--navy)",v:meds.length,l:"All Medicines"},
      {id:"expired",color:"var(--danger)",v:expGrps.expired.length,l:"Expired"},
      {id:"critical",color:"#e65100",v:expGrps.critical.length,l:"< 30 Days"},
      {id:"soon",color:"var(--warn)",v:expGrps.soon.length,l:"< 90 Days"},
      {id:"safe",color:"var(--ok)",v:expGrps.safe.length,l:"6 Months+"},
    ];
    const listData=expF==="all"?[...meds].sort((a,b)=>new Date(a.expiry)-new Date(b.expiry)):expF==="expired"?expGrps.expired:expF==="critical"?expGrps.critical:expF==="soon"?expGrps.soon:expGrps.safe;
    return(
      <div>
        <div className="exp-summary fu">
          {tiles.map(t=>(
            <div key={t.id} className={`exp-tile${expF===t.id?" active":""}`}
              style={expF===t.id?{borderColor:t.color,background:`${t.color}0d`}:{}}
              onClick={()=>setExpF(t.id)}>
              <div className="exp-tile-v" style={{color:expF===t.id?t.color:"var(--navy)"}}>{t.v}</div>
              <div className="exp-tile-l">{t.l}</div>
            </div>
          ))}
        </div>
        <div className="exp-list fu1">
          <div className="med-th"><div className="med-tt">Expiry Timeline</div><div className="med-tc">{listData.length} medicines</div></div>
          {listData.length===0&&<div className="mm-empty"><div className="mm-empty-ico">✅</div><div className="mm-empty-txt">None in this category</div></div>}
          {listData.map(m=>{
            const days=daysUntil(m.expiry);
            const col=days<0?"var(--danger)":days<30?"#e65100":days<90?"var(--warn)":"var(--ok)";
            const pct=Math.min(Math.max((days+30)/395*100,0),100);
            return(
              <div className="exp-row" key={m.id}>
                <div className="exp-mi">
                  <div className="tmi" style={{background:catBg(m.category),width:36,height:36,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0}}>{CAT_ICON[m.category]}</div>
                  <div><div className="tmn">{m.name}</div><div className="tms">{m.sku} · {m.category}</div></div>
                </div>
                <span className="exp-pill" style={{background:`${col}15`,color:col}}>{days<0?`Expired ${Math.abs(days)}d ago`:`${days} days`}</span>
                <div>
                  <div className="exp-bar-wrap"><div className="exp-bar-fill" style={{width:`${pct}%`,background:col}}/></div>
                  <div style={{fontSize:10,color:"var(--soft)",marginTop:3,textAlign:"right"}}>{fmtDate(m.expiry)}</div>
                </div>
                <div className="tab">
                  <button className="tab-btn e" onClick={()=>openEdit(m)}><Ic n="edit" s={12}/></button>
                  <button className="tab-btn d" onClick={()=>openDel(m)}><Ic n="trash" s={12}/></button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  /* ——— ANALYTICS TAB ——— */
  const AnalyticsTab=()=>{
    const catC=CATEGORIES.map(c=>({c,n:meds.filter(m=>m.category===c).length})).sort((a,b)=>b.n-a.n);
    const maxC=Math.max(...catC.map(x=>x.n),1);
    const totalV=meds.reduce((s,m)=>s+m.price*m.stock,0);
    return(
      <div>
        <div className="an-grid fu">
          <div className="an-card">
            <div className="an-ttl">Medicines by Category</div>
            {catC.map(({c,n})=>(
              <div className="an-br" key={c}>
                <div className="an-bl">{c}</div>
                <div className="an-bt"><div className="an-bf" style={{width:`${n/maxC*100}%`,background:CAT_COLOR[c]||"var(--navy)"}}/></div>
                <div className="an-bv">{n}</div>
              </div>
            ))}
          </div>
          <div className="an-card">
            <div className="an-ttl">Stock Status</div>
            <div className="an-dw">
              <svg width="80" height="80" viewBox="0 0 80 80">
                {(()=>{
                  const total=stats.total||1;
                  const segs=[{v:stats.inStock,c:"var(--ok)"},{v:stats.lowStock,c:"var(--warn)"},{v:stats.outStock,c:"var(--danger)"}];
                  const r=32,cx=40,cy=40,circ=2*Math.PI*r;let off=0;
                  return segs.map((s,i)=>{const pct=s.v/total;const dash=pct*circ;const el=<circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.c} strokeWidth="12" strokeDasharray={`${dash} ${circ-dash}`} strokeDashoffset={-off*circ} transform="rotate(-90 40 40)"/>;off+=pct;return el;});
                })()}
                <text x="40" y="44" textAnchor="middle" fontSize="13" fontWeight="900" fill="var(--navy)">{stats.total}</text>
              </svg>
              <div className="an-leg">
                {[["In Stock",stats.inStock,"var(--ok)"],["Low Stock",stats.lowStock,"var(--warn)"],["Out of Stock",stats.outStock,"var(--danger)"]].map(([l,v,c])=>(
                  <div className="an-lr" key={l}><div className="an-ld" style={{background:c}}/>{l}: <strong style={{fontFamily:"'JetBrains Mono',monospace"}}>{v}</strong></div>
                ))}
              </div>
            </div>
          </div>
          <div className="an-card">
            <div className="an-ttl">Inventory Value</div>
            <div className="an-big">Rs.{(totalV/1000).toFixed(1)}K</div>
            <div className="an-big-sub">Total across {stats.total} medicines</div>
            <div style={{marginTop:14,display:"flex",flexDirection:"column",gap:7}}>
              {[{l:"Well-stocked",v:stats.inStock,c:"var(--ok)"},{l:"Low stock alerts",v:stats.lowStock,c:"var(--warn)"},{l:"Expiring soon",v:stats.expiring,c:"#6a1b9a"}].map(x=>(
                <div key={x.l} style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"var(--muted)"}}>
                  <span style={{display:"flex",alignItems:"center",gap:6}}><span style={{width:7,height:7,borderRadius:"50%",background:x.c,display:"inline-block"}}/>{x.l}</span>
                  <strong style={{color:"var(--navy)",fontFamily:"'JetBrains Mono',monospace"}}>{x.v}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="exp-list fu1">
          <div className="med-th"><div className="med-tt">Top Medicines by Stock Value</div></div>
          {[...meds].sort((a,b)=>(b.price*b.stock)-(a.price*a.stock)).slice(0,8).map(m=>(
            <div className="exp-row" key={m.id} style={{gridTemplateColumns:"1fr auto"}}>
              <div className="exp-mi">
                <div className="tmi" style={{background:catBg(m.category),width:36,height:36,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,flexShrink:0}}>{CAT_ICON[m.category]}</div>
                <div><div className="tmn">{m.name}</div><div className="tms">{m.category} · {m.stock} {m.unit}</div></div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontWeight:800,fontSize:14,fontFamily:"'JetBrains Mono',monospace",color:"var(--navy)"}}>Rs.{(m.price*m.stock).toLocaleString()}</div>
                <div style={{fontSize:10,color:"var(--soft)"}}>@ Rs.{m.price}/{m.unit}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  /* ——— RENDER ——— */
  return(
    <>
      <style>{CSS}</style>
      <div className="mm-app">
        <Sidebar/>
        <div className="mm-main">
          <Topbar/>
          <TabBar/>
          <div className="mm-body">
            {tab==="catalog"   &&<CatalogTab/>}
            {tab==="add"       &&<AddTab
                                 addDone={addDone}
                                 addForm={addForm}
                                 setAddForm={setAddForm}
                                 aErrs={aErrs}
                                 setAErrs={setAErrs}
                                 submitAdd={submitAdd}
                                 meds={meds}
                                 modal={modal}
                               />}
            {tab==="expiring"  &&<ExpiryTab/>}
            {tab==="analytics" &&<AnalyticsTab/>}
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {(modal?.type==="add"||modal?.type==="edit")&&(
        <div className="mm-ov" onClick={e=>e.target===e.currentTarget&&setModal(null)}>
          <div className="mm-modal">
            <div className="mm-mh">
              <div><div className="mm-mt">{modal.type==="add"?"Add New Medicine":"Edit Medicine"}</div><div className="mm-ms">{modal.type==="edit"?`Editing: ${modal.data?.name}`:"Duplicates blocked automatically"}</div></div>
              <button className="mm-mc" onClick={()=>setModal(null)}><Ic n="x" s={14}/></button>
            </div>
            <div className="mm-mb">
              <div className="mm-fg">
                {MF("name","Medicine Name *","text","e.g. Panadol 500mg",true)}
                <div className="mm-fld"><label className="mm-fl">Category</label><select className="mm-inp" value={form.category||"Analgesic"} onChange={e=>setForm(p=>({...p,category:e.target.value}))}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
                <div className="mm-fld"><label className="mm-fl">Unit</label><select className="mm-inp" value={form.unit||"Tablets"} onChange={e=>setForm(p=>({...p,unit:e.target.value}))}>{UNITS.map(u=><option key={u}>{u}</option>)}</select></div>
                {MF("price","Price (Rs.) *","number","0")}
                {MF("stock","Stock Quantity *","number","0")}
                {MF("expiry","Expiry Date *","date")}
                {MF("sku","SKU / Barcode *","text","MED-XXX")}
                <div className="mm-fld"><label className="mm-fl">Supplier</label><select className="mm-inp" value={form.supplier||"PharmaCo"} onChange={e=>setForm(p=>({...p,supplier:e.target.value}))}>{SUPPLIERS.map(s=><option key={s}>{s}</option>)}</select></div>
                <div className="mm-fld full"><label className="mm-fl">Description</label><textarea className="mm-inp mm-inp-ta" placeholder="Brief description…" value={form.desc||""} onChange={e=>setForm(p=>({...p,desc:e.target.value}))}/></div>
              </div>
            </div>
            <div className="mm-mf">
              <button className="mm-bc" onClick={()=>setModal(null)}>Cancel</button>
              <button className="mm-bok" onClick={handleSave}>{modal.type==="add"?"➕ Add Medicine":"💾 Save Changes"}</button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {modal?.type==="delete"&&(
        <div className="mm-ov" onClick={e=>e.target===e.currentTarget&&setModal(null)}>
          <div className="mm-modal" style={{maxWidth:420}}>
            <div className="mm-mh">
              <div><div className="mm-mt">Delete Medicine</div><div className="mm-ms">This cannot be undone</div></div>
              <button className="mm-mc" onClick={()=>setModal(null)}><Ic n="x" s={14}/></button>
            </div>
            <div className="mm-mb">
              <div style={{background:"var(--danger-pale)",border:"1px solid rgba(229,57,53,.2)",borderRadius:12,padding:"12px 15px",marginBottom:14,display:"flex",alignItems:"center",gap:11}}>
                <span style={{fontSize:22}}>{CAT_ICON[modal.data.category]||"💊"}</span>
                <div><div style={{fontWeight:800,fontSize:14,color:"var(--navy)"}}>{modal.data.name}</div><div style={{fontSize:12,color:"var(--muted)"}}>SKU: {modal.data.sku} · Stock: {modal.data.stock} {modal.data.unit}</div></div>
              </div>
              <p style={{fontSize:14,color:"var(--muted)",lineHeight:1.7}}>Permanently remove <strong style={{color:"var(--navy)"}}>{modal.data.name}</strong> from the catalog? This action cannot be reversed.</p>
            </div>
            <div className="mm-mf">
              <button className="mm-bc" onClick={()=>setModal(null)}>Cancel</button>
              <button className="mm-bok mm-bdel" onClick={handleDel}>🗑 Delete Medicine</button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast&&(
        <div className="mm-toast">
          <div className="mm-ti" style={{background:toast.type==="ok"?"var(--ok-pale)":toast.type==="warn"?"var(--warn-pale)":"var(--danger-pale)"}}>
            <Ic n={toast.type==="ok"?"check":"x"} s={14} c={toast.type==="ok"?"var(--ok)":toast.type==="warn"?"var(--warn)":"var(--danger)"}/>
          </div>
          <div><div className="mm-tm">{toast.msg}</div>{toast.sub&&<div className="mm-ts">{toast.sub}</div>}</div>
        </div>
      )}
    </>
  );
}
