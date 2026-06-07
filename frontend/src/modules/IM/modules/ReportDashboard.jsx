import { useState, useMemo, useRef, useEffect } from "react";

/* ═══════════════════════════════════════════════════════════════
   ReportDashboard.jsx — MediPredict Pro
   Tabs: Executive Overview · AI Predictions · Reports
   Props (optional): { user, medicines, sales }
═══════════════════════════════════════════════════════════════ */

/* ── MOCK DATA ── */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const CATEGORIES = ["Analgesic","Antibiotic","Supplement","Antacid","Diabetic","Cardiac","Antihistamine","Respiratory"];
const CAT_COLOR = {
  Analgesic:"#0a2a5e", Antibiotic:"#0097a7", Supplement:"#558b2f", Antacid:"#f59e0b",
  Diabetic:"#1565c0",  Cardiac:"#c62828",    Antihistamine:"#6a1b9a", Respiratory:"#00838f",
};

const SALES_DATA = [
  {month:"Jan",sales:182400,units:3240,target:170000,stock:4820000},
  {month:"Feb",sales:195600,units:3510,target:180000,stock:4650000},
  {month:"Mar",sales:178200,units:3180,target:190000,stock:4780000},
  {month:"Apr",sales:221500,units:3960,target:200000,stock:4420000},
  {month:"May",sales:248900,units:4450,target:220000,stock:4100000},
  {month:"Jun",sales:235100,units:4200,target:230000,stock:4290000},
  {month:"Jul",sales:267300,units:4780,target:250000,stock:3950000},
  {month:"Aug",sales:291800,units:5220,target:270000,stock:3680000},
  {month:"Sep",sales:256400,units:4580,target:280000,stock:3910000},
  {month:"Oct",sales:312700,units:5590,target:290000,stock:3450000},
  {month:"Nov",sales:334500,units:5980,target:310000,stock:3210000},
  {month:"Dec",sales:298200,units:5330,target:320000,stock:3490000},
];

const AI_DATA = [
  {month:"Jan",actual:3240,predicted:3180,confidence:91,demand_index:72},
  {month:"Feb",actual:3510,predicted:3620,confidence:88,demand_index:76},
  {month:"Mar",actual:3180,predicted:3090,confidence:93,demand_index:68},
  {month:"Apr",actual:3960,predicted:3840,confidence:87,demand_index:84},
  {month:"May",actual:4450,predicted:4510,confidence:90,demand_index:91},
  {month:"Jun",actual:4200,predicted:4320,confidence:86,demand_index:88},
  {month:"Jul",actual:4780,predicted:4650,confidence:92,demand_index:96},
  {month:"Aug",actual:5220,predicted:5380,confidence:89,demand_index:104},
  {month:"Sep",actual:4580,predicted:4410,confidence:94,demand_index:89},
  {month:"Oct",actual:5590,predicted:5720,confidence:88,demand_index:112},
  {month:"Nov",actual:5980,predicted:5810,confidence:91,demand_index:119},
  {month:"Dec",actual:null,predicted:5640,confidence:85,demand_index:113},
];

const AI_MEDICINE_PREDICTIONS = [
  {name:"Panadol 500mg",       category:"Analgesic",     current:320,predicted:410, trend:"up",   confidence:92, reorder_by:"Mar 10"},
  {name:"Amoxicillin 250mg",   category:"Antibiotic",    current:18, predicted:65,  trend:"up",   confidence:88, reorder_by:"Mar 02"},
  {name:"Metformin 500mg",     category:"Diabetic",      current:180,predicted:195, trend:"up",   confidence:94, reorder_by:"Apr 15"},
  {name:"Cetirizine 10mg",     category:"Antihistamine", current:410,predicted:280, trend:"down", confidence:87, reorder_by:null},
  {name:"Atorvastatin 10mg",   category:"Cardiac",       current:95, predicted:130, trend:"up",   confidence:90, reorder_by:"Mar 20"},
  {name:"Salbutamol Inhaler",  category:"Respiratory",   current:28, predicted:52,  trend:"up",   confidence:86, reorder_by:"Mar 08"},
  {name:"Insulin Glargine",    category:"Diabetic",      current:22, predicted:38,  trend:"up",   confidence:93, reorder_by:"Mar 05"},
  {name:"Vitamin C 1000mg",    category:"Supplement",    current:240,predicted:180, trend:"down", confidence:89, reorder_by:null},
];

const CAT_SALES = [
  {cat:"Analgesic",sales:842000,pct:24,growth:8.2},
  {cat:"Diabetic",sales:714000,pct:20,growth:12.5},
  {cat:"Cardiac",sales:567000,pct:16,growth:6.8},
  {cat:"Antibiotic",sales:498000,pct:14,growth:-2.1},
  {cat:"Supplement",sales:356000,pct:10,growth:15.4},
  {cat:"Respiratory",sales:284000,pct:8,growth:4.3},
  {cat:"Antihistamine",sales:213000,pct:6,growth:9.7},
  {cat:"Antacid",sales:71000,pct:2,growth:1.2},
];

/* generate daily report rows */
const genReportRows = () => {
  const rows = [];
  const meds = ["Panadol 500mg","Amoxicillin 250mg","Vitamin C","Omeprazole","Metformin","Atorvastatin","Cetirizine","Ibuprofen","Azithromycin","Zinc 50mg","Losartan","Salbutamol","Insulin Glargine"];
  const cats = ["Analgesic","Antibiotic","Supplement","Antacid","Diabetic","Cardiac","Antihistamine","Respiratory"];
  for(let i=0;i<60;i++){
    const d=new Date(2026,1,Math.floor(i/3)+1);
    const units=Math.floor(Math.random()*200)+20;
    const price=Math.floor(Math.random()*400)+30;
    rows.push({
      id:i+1,
      date:d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}),
      dateISO:d.toISOString().split("T")[0],
      medicine:meds[i%meds.length],
      category:cats[i%cats.length],
      units,
      price,
      revenue:units*price,
      stock:Math.floor(Math.random()*400)+10,
      status:Math.random()>0.15?"Completed":"Pending",
    });
  }
  return rows;
};
const ALL_REPORT_ROWS = genReportRows();

/* ── SIDEBAR NAV ── */
const SB_NAV = [
  {id:"overview",    label:"Executive Overview",  icon:"home",      section:"DASHBOARD"},
  {id:"predictions", label:"AI Predictions",      icon:"brain",     section:"DASHBOARD"},
  {id:"reports",     label:"Filterable Reports",  icon:"fileText",  section:"DASHBOARD"},
  {id:"medicine",    label:"Medicine Catalog",    icon:"pill",      section:"OTHER MODULES"},
  {id:"inventory",   label:"Inventory",           icon:"box",       section:"OTHER MODULES"},
  {id:"sales",       label:"Sales & Billing",     icon:"receipt",   section:"OTHER MODULES"},
];

/* ══════════════════════════════════════════════════════════════
   CSS
══════════════════════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Sora',sans-serif;background:#f0f4fa;color:#0a2a5e}
input,button,select,textarea{font-family:'Sora',sans-serif}
:root{
  --navy:#0a2a5e;--navy-l:#0d3570;--navy-d:#071d42;
  --cyan:#00bcd4;--cyan-d:#0097a7;--cyan-pale:rgba(0,188,212,.10);
  --light:#f0f4fa;--grey:#e2e9f3;--white:#ffffff;--muted:#5b7a9e;--soft:#8faabb;
  --ok:#43a047;--ok-pale:rgba(67,160,71,.10);
  --warn:#f59e0b;--warn-pale:rgba(245,158,11,.10);
  --danger:#e53935;--danger-pale:rgba(229,57,53,.10);
  --purple:#6a1b9a;--purple-pale:rgba(106,27,154,.10);
  --sh:0 2px 16px rgba(10,42,94,.07);--sh2:0 8px 32px rgba(10,42,94,.13);--sh3:0 20px 60px rgba(10,42,94,.18);
}
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
@keyframes pop{0%{transform:scale(.93);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes barGrow{from{height:0}to{height:var(--h)}}
@keyframes lineIn{from{stroke-dashoffset:var(--len)}to{stroke-dashoffset:0}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
.fu{animation:fadeUp .4s ease both}
.fu1{animation:fadeUp .4s .06s ease both}
.fu2{animation:fadeUp .4s .12s ease both}
.fu3{animation:fadeUp .4s .18s ease both}
.fi{animation:fadeIn .35s ease both}

/* ══ APP SHELL ══ */
.rd-app{display:flex;min-height:100vh;background:var(--light)}

/* ══ SIDEBAR ══ */
.rd-sb{width:252px;flex-shrink:0;background:var(--navy-d);display:flex;flex-direction:column;position:fixed;inset:0 auto 0 0;z-index:100}
.rd-sb-logo{display:flex;align-items:center;gap:11px;padding:20px 22px 18px;border-bottom:1px solid rgba(255,255,255,.07)}
.rd-sb-logo-txt{font-size:14px;font-weight:800;color:#fff;line-height:1.2}
.rd-sb-logo-txt span{color:var(--cyan)}
.rd-sb-logo-sub{font-size:9px;color:rgba(255,255,255,.28);font-weight:500;letter-spacing:.5px;text-transform:uppercase;margin-top:1px}
.rd-sb-nav{flex:1;padding:14px 0;overflow-y:auto}
.rd-sb-sec{font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.20);padding:0 22px;margin:14px 0 4px}
.rd-sb-item{display:flex;align-items:center;gap:12px;padding:11px 22px;cursor:pointer;font-size:13px;font-weight:500;color:rgba(255,255,255,.48);transition:all .15s;position:relative;border:none;background:none;width:100%;text-align:left}
.rd-sb-item:hover{color:rgba(255,255,255,.88);background:rgba(255,255,255,.04)}
.rd-sb-item.on{color:#fff;background:rgba(0,188,212,.12)}
.rd-sb-item.on::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--cyan);border-radius:0 2px 2px 0}
.rd-sb-ico{width:18px;flex-shrink:0;display:flex;align-items:center;justify-content:center}
.rd-sb-bot{padding:14px 20px;border-top:1px solid rgba(255,255,255,.07)}
.rd-sb-stats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:11px}
.rd-sb-mini{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:9px;padding:8px 10px;text-align:center}
.rd-sb-mini-v{font-size:15px;font-weight:900;color:#fff;font-family:'JetBrains Mono',monospace}
.rd-sb-mini-l{font-size:8px;color:rgba(255,255,255,.28);font-weight:600;text-transform:uppercase;letter-spacing:.4px;margin-top:1px}
.rd-sb-user{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:10px;cursor:pointer;transition:background .15s}
.rd-sb-user:hover{background:rgba(255,255,255,.05)}
.rd-sb-av{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#0a2a5e,#0d3b7a);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;flex-shrink:0;border:2px solid rgba(255,255,255,.12)}
.rd-sb-un{font-size:12px;font-weight:700;color:#fff;line-height:1.2}
.rd-sb-ur{font-size:10px;color:rgba(255,255,255,.32);font-weight:500}

/* ══ MAIN ══ */
.rd-main{margin-left:252px;flex:1;display:flex;flex-direction:column;min-height:100vh}

/* ══ TOPBAR ══ */
.rd-topbar{height:62px;background:#fff;border-bottom:1px solid var(--grey);display:flex;align-items:center;justify-content:space-between;padding:0 28px;position:sticky;top:0;z-index:50;box-shadow:0 2px 10px rgba(10,42,94,.06)}
.rd-tb-left{display:flex;align-items:center;gap:14px}
.rd-tb-bc{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)}
.rd-tb-bc b{color:var(--navy);font-weight:700;font-size:13px}
.rd-tb-div{width:1px;height:22px;background:var(--grey)}
.rd-tb-search{position:relative;width:220px}
.rd-tb-search-ic{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.rd-tb-search input{width:100%;padding:8px 12px 8px 32px;border:1.5px solid var(--grey);border-radius:9px;background:var(--light);font-size:12px;color:var(--navy);outline:none;transition:all .2s}
.rd-tb-search input:focus{border-color:var(--navy);background:#fff}
.rd-tb-right{display:flex;align-items:center;gap:8px}
.rd-tb-chip{display:flex;align-items:center;gap:6px;padding:5px 12px;border-radius:9px;border:1px solid var(--grey);background:#fff;cursor:pointer;font-size:12px;font-weight:600;color:var(--muted);transition:all .2s}
.rd-tb-chip:hover{border-color:var(--navy);color:var(--navy)}
.rd-tb-chip.active{border-color:var(--cyan);color:var(--cyan-d);background:var(--cyan-pale)}
.rd-tb-profile{display:flex;align-items:center;gap:8px;padding:5px 12px;border-radius:10px;border:1px solid var(--grey);background:#fff;cursor:pointer;transition:all .2s}
.rd-tb-profile:hover{border-color:var(--cyan)}
.rd-tb-av{width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#0a2a5e,#0d3b7a);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#fff;flex-shrink:0}
.rd-tb-name{font-size:12px;font-weight:700;color:var(--navy)}
.rd-tb-role{font-size:9px;font-weight:700;letter-spacing:.5px;padding:2px 6px;border-radius:100px;background:var(--cyan-pale);color:var(--cyan-d);text-transform:uppercase}

/* ══ TABBAR ══ */
.rd-tabs{background:#fff;border-bottom:2px solid var(--grey);padding:0 28px;display:flex;align-items:flex-end;gap:0;position:sticky;top:62px;z-index:49}
.rd-tab{display:flex;align-items:center;gap:7px;padding:13px 20px 11px;font-size:13px;font-weight:600;color:var(--muted);cursor:pointer;border:none;background:none;border-bottom:2px solid transparent;margin-bottom:-2px;transition:all .18s;white-space:nowrap}
.rd-tab:hover{color:var(--navy)}
.rd-tab.on{color:var(--navy);font-weight:700;border-bottom-color:var(--cyan)}
.rd-tab-ai{font-size:9px;font-weight:700;padding:2px 6px;border-radius:100px;background:linear-gradient(135deg,#6a1b9a,#0097a7);color:#fff;text-transform:uppercase;letter-spacing:.4px}

/* ══ BODY ══ */
.rd-body{padding:24px 28px;flex:1}

/* ══ KPI ROW ══ */
.rd-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
.rd-kpi{background:#fff;border:1px solid var(--grey);border-radius:16px;padding:18px 20px;box-shadow:var(--sh);transition:all .22s;position:relative;overflow:hidden}
.rd-kpi:hover{transform:translateY(-2px);box-shadow:var(--sh2)}
.rd-kpi::before{content:'';position:absolute;inset:0;opacity:0;transition:opacity .22s}
.rd-kpi:hover::before{opacity:1}
.rd-kpi-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:12px}
.rd-kpi-ico{width:44px;height:44px;border-radius:13px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.rd-kpi-badge{font-size:11px;font-weight:700;padding:4px 9px;border-radius:100px;display:flex;align-items:center;gap:4px}
.rd-kpi-badge.up{background:var(--ok-pale);color:var(--ok)}
.rd-kpi-badge.down{background:var(--danger-pale);color:var(--danger)}
.rd-kpi-v{font-size:28px;font-weight:900;color:var(--navy);font-family:'JetBrains Mono',monospace;line-height:1;margin-bottom:4px}
.rd-kpi-l{font-size:11px;color:var(--soft);font-weight:600;text-transform:uppercase;letter-spacing:.5px}
.rd-kpi-sub{font-size:11px;color:var(--muted);margin-top:6px}

/* ══ CHARTS ROW ══ */
.rd-charts-row{display:grid;grid-template-columns:1fr 380px;gap:14px;margin-bottom:22px}
.rd-chart-card{background:#fff;border:1px solid var(--grey);border-radius:18px;padding:22px;box-shadow:var(--sh);overflow:hidden}
.rd-chart-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
.rd-chart-ttl{font-size:15px;font-weight:800;color:var(--navy)}
.rd-chart-sub{font-size:11px;color:var(--muted);margin-top:3px}
.rd-chart-legend{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.rd-leg-item{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:var(--muted);cursor:pointer}
.rd-leg-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
.rd-leg-dash{width:18px;height:3px;border-radius:2px;flex-shrink:0}
.rd-chart-ctrl{display:flex;gap:4px}
.rd-ctrl-btn{padding:5px 11px;border-radius:7px;font-size:11px;font-weight:700;border:1.5px solid var(--grey);background:#fff;color:var(--muted);cursor:pointer;transition:all .15s}
.rd-ctrl-btn.on{border-color:var(--navy);background:var(--navy);color:#fff}

/* ══ SVG CHARTS ══ */
.rd-bar-chart{width:100%;height:200px;overflow:visible}
.rd-line-chart{width:100%;height:200px;overflow:visible}
.rd-chart-axis{font-family:'JetBrains Mono',monospace;font-size:9px;fill:var(--soft)}
.rd-chart-grid{stroke:var(--grey);stroke-width:1}
.rd-bar{transition:opacity .15s;cursor:pointer}
.rd-bar:hover{opacity:.8}
.rd-line-path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.rd-line-dot{transition:r .15s;cursor:pointer}
.rd-line-dot:hover{r:5}

/* Donut */
.rd-donut-wrap{display:flex;align-items:center;gap:20px;margin-top:10px}
.rd-donut-leg{display:flex;flex-direction:column;gap:8px;flex:1}
.rd-donut-row{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--navy);font-weight:600;cursor:pointer;padding:5px 8px;border-radius:8px;transition:background .15s}
.rd-donut-row:hover{background:var(--light)}
.rd-donut-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0}
.rd-donut-pct{margin-left:auto;font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--muted)}

/* ══ BOTTOM ROW ══ */
.rd-bottom-row{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:22px}

/* ══ STOCK VALUE AREA CHART ══ */
.rd-area-chart{width:100%;height:140px;overflow:visible}

/* ══ TOP PERFORMERS ══ */
.rd-perf-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--grey)}
.rd-perf-row:last-child{border-bottom:none}
.rd-perf-ico{width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0}
.rd-perf-name{font-size:13px;font-weight:700;color:var(--navy);flex:1}
.rd-perf-cat{font-size:10px;color:var(--muted)}
.rd-perf-rev{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;color:var(--navy)}
.rd-perf-bar{height:4px;border-radius:2px;margin-top:3px;transition:width .5s ease}

/* ══ AI PREDICTIONS TAB ══ */
.ai-hero{background:linear-gradient(135deg,var(--navy-d) 0%,#0d3570 50%,#00738a 100%);border-radius:20px;padding:26px 30px;margin-bottom:20px;position:relative;overflow:hidden}
.ai-hero::before{content:'';position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Ccircle cx='30' cy='30' r='20'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")}
.ai-hero-ttl{font-size:22px;font-weight:900;color:#fff;letter-spacing:-.03em;margin-bottom:5px}
.ai-hero-sub{font-size:13px;color:rgba(255,255,255,.5);margin-bottom:18px}
.ai-hero-stats{display:flex;gap:24px}
.ai-hero-stat{text-align:center}
.ai-hero-v{font-size:26px;font-weight:900;color:#fff;font-family:'JetBrains Mono',monospace;line-height:1}
.ai-hero-l{font-size:10px;color:rgba(255,255,255,.4);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-top:3px}
.ai-badge{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:100px;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;position:absolute;top:22px;right:24px}
.ai-badge-live{background:rgba(0,255,136,.15);border:1px solid rgba(0,255,136,.3);color:#00ff88}
.ai-badge-dot{width:6px;height:6px;border-radius:50%;background:#00ff88;animation:pulse 1.5s ease infinite}

.ai-chart-row{display:grid;grid-template-columns:1fr 320px;gap:14px;margin-bottom:18px}
.ai-chart-card{background:#fff;border:1px solid var(--grey);border-radius:18px;padding:22px;box-shadow:var(--sh)}

.ai-pred-table{background:#fff;border:1px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:var(--sh)}
.ai-pt-hdr{display:flex;align-items:center;justify-content:space-between;padding:16px 22px;border-bottom:1px solid var(--grey)}
.ai-pt-ttl{font-size:15px;font-weight:800;color:var(--navy)}
.ai-pt-row{display:grid;grid-template-columns:1fr 70px 70px 80px 90px 100px;align-items:center;gap:12px;padding:12px 22px;border-bottom:1px solid var(--grey);transition:background .15s}
.ai-pt-row:last-child{border-bottom:none}
.ai-pt-row:hover{background:#f8fafc}
.ai-pt-head{background:var(--light);font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--soft);padding:9px 22px}
.ai-med-cell{display:flex;align-items:center;gap:9px}
.ai-med-ico{width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:13px;flex-shrink:0}
.ai-med-name{font-size:13px;font-weight:700;color:var(--navy)}
.ai-med-cat{font-size:10px;color:var(--muted)}
.ai-trend-up{color:var(--ok);display:flex;align-items:center;gap:3px;font-size:12px;font-weight:700}
.ai-trend-down{color:var(--danger);display:flex;align-items:center;gap:3px;font-size:12px;font-weight:700}
.ai-conf-bar{height:5px;border-radius:3px;background:var(--grey);overflow:hidden;margin-top:3px}
.ai-conf-fill{height:100%;border-radius:3px;background:linear-gradient(90deg,var(--cyan-d),var(--cyan))}
.ai-reorder{font-size:11px;font-weight:700;padding:3px 8px;border-radius:6px}
.ai-reorder.urgent{background:var(--danger-pale);color:var(--danger)}
.ai-reorder.soon{background:var(--warn-pale);color:var(--warn)}
.ai-reorder.none{background:var(--ok-pale);color:var(--ok)}

/* accuracy meter */
.ai-acc-ring{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px}
.ai-acc-v{font-size:32px;font-weight:900;color:var(--navy);font-family:'JetBrains Mono',monospace}
.ai-acc-l{font-size:11px;color:var(--muted);margin-top:4px;font-weight:600;text-transform:uppercase;letter-spacing:.5px}

/* confidence legend */
.ai-legend-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.ai-leg-card{background:var(--light);border-radius:10px;padding:11px 13px}
.ai-leg-v{font-size:18px;font-weight:900;color:var(--navy);font-family:'JetBrains Mono',monospace}
.ai-leg-l{font-size:10px;color:var(--muted);font-weight:600;text-transform:uppercase;letter-spacing:.4px;margin-top:2px}

/* ══ REPORTS TAB ══ */
.rp-toolbar{display:flex;align-items:center;gap:10px;margin-bottom:18px;flex-wrap:wrap;background:#fff;border:1px solid var(--grey);border-radius:14px;padding:14px 18px;box-shadow:var(--sh)}
.rp-filter-group{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1}
.rp-sel{padding:9px 12px;border:1.5px solid var(--grey);border-radius:9px;background:var(--light);color:var(--navy);font-size:12px;outline:none;cursor:pointer;transition:border .2s;font-family:'Sora',sans-serif}
.rp-sel:focus{border-color:var(--navy)}
.rp-inp{padding:9px 12px;border:1.5px solid var(--grey);border-radius:9px;background:var(--light);color:var(--navy);font-size:12px;outline:none;transition:border .2s;font-family:'Sora',sans-serif;width:130px}
.rp-inp:focus{border-color:var(--navy)}
.rp-search{position:relative}
.rp-search-ic{position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.rp-search input{padding:9px 12px 9px 32px;border:1.5px solid var(--grey);border-radius:9px;background:var(--light);color:var(--navy);font-size:12px;outline:none;transition:border .2s;font-family:'Sora',sans-serif;width:200px}
.rp-search input:focus{border-color:var(--navy);background:#fff}
.rp-export-group{display:flex;gap:7px}
.rp-exp-btn{display:flex;align-items:center;gap:6px;padding:9px 16px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;transition:all .2s;border:none;white-space:nowrap}
.rp-exp-pdf{background:var(--danger);color:#fff}.rp-exp-pdf:hover{background:#c62828}
.rp-exp-csv{background:var(--ok);color:#fff}.rp-exp-csv:hover{background:#388e3c}

/* summary cards */
.rp-summary{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:18px}
.rp-sum-card{background:#fff;border:1px solid var(--grey);border-radius:14px;padding:15px 17px;box-shadow:var(--sh);text-align:center}
.rp-sum-v{font-size:20px;font-weight:900;color:var(--navy);font-family:'JetBrains Mono',monospace;line-height:1}
.rp-sum-l{font-size:10px;color:var(--soft);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-top:4px}

/* table */
.rp-table-wrap{background:#fff;border:1px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:var(--sh)}
.rp-table-hdr{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;border-bottom:1px solid var(--grey)}
.rp-table-ttl{font-size:14px;font-weight:800;color:var(--navy)}
.rp-table-cnt{font-size:12px;color:var(--soft);font-weight:600}
.rp-table{width:100%;border-collapse:collapse}
.rp-table thead tr{border-bottom:1px solid var(--grey)}
.rp-table th{text-align:left;font-size:9px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--soft);padding:10px 16px;background:var(--light);cursor:pointer;user-select:none;white-space:nowrap}
.rp-table th:first-child{padding-left:22px}.rp-table th:last-child{padding-right:22px}
.rp-table th:hover{color:var(--navy)}
.rp-table td{padding:11px 16px;border-bottom:1px solid var(--grey);font-size:12px;vertical-align:middle}
.rp-table td:first-child{padding-left:22px}.rp-table td:last-child{padding-right:22px}
.rp-table tbody tr{transition:background .12s;cursor:pointer}
.rp-table tbody tr:hover{background:#f8fafc}
.rp-table tbody tr:last-child td{border-bottom:none}
.rp-status-ok{display:inline-flex;align-items:center;padding:3px 9px;border-radius:100px;font-size:10px;font-weight:700;background:var(--ok-pale);color:var(--ok)}
.rp-status-pend{display:inline-flex;align-items:center;padding:3px 9px;border-radius:100px;font-size:10px;font-weight:700;background:var(--warn-pale);color:var(--warn)}
.rp-page{display:flex;align-items:center;justify-content:space-between;padding:14px 22px;border-top:1px solid var(--grey)}
.rp-page-info{font-size:12px;color:var(--muted)}
.rp-page-btns{display:flex;gap:5px}
.rp-page-btn{width:30px;height:30px;border-radius:8px;border:1.5px solid var(--grey);background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .18s;font-size:12px;font-weight:700}
.rp-page-btn:hover{border-color:var(--navy);color:var(--navy)}
.rp-page-btn.on{background:var(--navy);color:#fff;border-color:var(--navy)}
.rp-page-btn:disabled{opacity:.3;cursor:default}

/* ══ EXPORT TOAST / MODAL ══ */
.rd-toast{position:fixed;bottom:26px;right:26px;z-index:999;display:flex;align-items:center;gap:11px;background:#fff;border:1px solid var(--grey);border-radius:14px;padding:13px 17px;box-shadow:var(--sh3);animation:slideIn .3s ease;min-width:260px}
.rd-toast-i{width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.rd-toast-m{font-size:13px;font-weight:700;color:var(--navy)}
.rd-toast-s{font-size:11px;color:var(--muted);margin-top:1px}

/* ══ EMPTY ══ */
.rd-empty{text-align:center;padding:48px 20px}
.rd-empty-ico{font-size:40px;margin-bottom:10px;opacity:.35}
.rd-empty-txt{font-size:14px;font-weight:700;color:var(--navy);margin-bottom:5px}
.rd-empty-sub{font-size:12px;color:var(--muted)}

/* ══ TOOLTIP ══ */
.rd-tooltip{position:absolute;background:var(--navy-d);color:#fff;font-size:11px;font-weight:600;padding:6px 10px;border-radius:8px;pointer-events:none;z-index:200;white-space:nowrap;box-shadow:var(--sh2);font-family:'JetBrains Mono',monospace}
`;

/* ── ICONS ── */
const ICONS = {
  search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
  brain: <><path d="M9.5 2A2.5 2.5 0 007 4.5v0A2.5 2.5 0 004.5 7v0a2.5 2.5 0 000 5v0A2.5 2.5 0 007 14.5v0A2.5 2.5 0 009.5 17H11v4h2v-4h1.5A2.5 2.5 0 0017 14.5v0a2.5 2.5 0 000-5v0A2.5 2.5 0 0014.5 7v0A2.5 2.5 0 0012 4.5v0A2.5 2.5 0 009.5 2z"/></>,
  fileText: <><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></>,
  pill: <><path d="M10.5 20H4a2 2 0 01-2-2V6a2 2 0 012-2h3.5"/><path d="M13.5 4H20a2 2 0 012 2v12a2 2 0 01-2 2h-6.5"/><line x1="12" y1="4" x2="12" y2="20"/></>,
  box: <><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></>,
  receipt: <><polyline points="6 12 6 2 18 2 18 12"/><path d="M6 12H2l4 8 4-4 4 4 4-8h-4"/></>,
  trendUp: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
  trendDown: <><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></>,
  download: <><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
  filter: <><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></>,
  chevronD: <polyline points="6 9 12 15 18 9"/>,
  chevronL: <polyline points="15 18 9 12 15 6"/>,
  chevronR: <polyline points="9 18 15 12 9 6"/>,
  bell: <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></>,
  sortAsc: <><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></>,
  sortDesc: <><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></>,
  check: <polyline points="20 6 9 17 4 12"/>,
  x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  sparkle: <><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></>,
  zap: <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></>,
};
const Ic = ({n,s=14,c="currentColor"}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>
);

const Logo = ({size=30}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="lgN2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#0a2a5e"/><stop offset="100%" stopColor="#0d3b7a"/></linearGradient>
      <linearGradient id="lgS2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#c0cfe8"/><stop offset="50%" stopColor="#e8eef8"/><stop offset="100%" stopColor="#8899bb"/></linearGradient>
    </defs>
    <polygon points="50,4 93,27 93,73 50,96 7,73 7,27" fill="url(#lgS2)"/>
    <polygon points="50,10 87,30 87,70 50,90 13,70 13,30" fill="url(#lgN2)"/>
    <text x="50" y="66" textAnchor="middle" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="38" fill="white" opacity=".95">M</text>
  </svg>
);

/* ── HELPERS ── */
const fmtM  = v => `Rs.${(v/1000000).toFixed(2)}M`;
const fmtK  = v => `Rs.${(v/1000).toFixed(1)}K`;
const fmtN  = v => v?.toLocaleString() ?? "—";
const pct   = (a,b) => b ? ((a-b)/b*100).toFixed(1) : 0;
const catBg = cat => `${CAT_COLOR[cat]||"#0a2a5e"}18`;

/* ══════════════════════════════════════════════════════════════
   CHART COMPONENTS
══════════════════════════════════════════════════════════════ */

/* ── BAR + LINE COMBO CHART ── */
function ComboChart({ data, metricA="sales", metricB="target", labelA="Sales", labelB="Target", period=12 }) {
  const [hovered, setHovered] = useState(null);
  const slice = data.slice(-period);
  const maxV = Math.max(...slice.map(d => Math.max(d[metricA]||0, d[metricB]||0)));
  const W=580, H=170, PAD_L=48, PAD_B=28, PAD_T=10;
  const cW = W - PAD_L;
  const cH = H - PAD_B - PAD_T;
  const barW = (cW / slice.length) * 0.5;
  const getX = i => PAD_L + (i / slice.length) * cW + cW / slice.length / 2;
  const getY = v => PAD_T + cH - (v / maxV) * cH;
  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  const linePts = slice.map((d,i) => `${getX(i)},${getY(d[metricB]||0)}`).join(" ");

  return (
    <svg className="rd-bar-chart" viewBox={`0 0 ${W} ${H}`} style={{overflow:"visible"}}>
      {/* Grid */}
      {gridLines.map(g => (
        <g key={g}>
          <line className="rd-chart-grid" x1={PAD_L} y1={PAD_T+cH-g*cH} x2={W} y2={PAD_T+cH-g*cH} strokeDasharray="4,4" opacity=".5"/>
          <text className="rd-chart-axis" x={PAD_L-6} y={PAD_T+cH-g*cH+3} textAnchor="end">
            {g===0?"0":`${(maxV*g/1000).toFixed(0)}K`}
          </text>
        </g>
      ))}
      {/* X axis */}
      <line x1={PAD_L} y1={PAD_T+cH} x2={W} y2={PAD_T+cH} stroke="var(--grey)" strokeWidth="1"/>
      {/* Bars */}
      {slice.map((d,i) => {
        const x = getX(i);
        const y = getY(d[metricA]||0);
        const bh = cH - (y - PAD_T);
        return (
          <g key={i}>
            <rect className="rd-bar" x={x-barW/2} y={y} width={barW} height={bh}
              fill={hovered===i?"var(--cyan-d)":"var(--navy)"} rx="3"
              opacity={hovered!==null&&hovered!==i?0.4:0.85}
              onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)}/>
            <text className="rd-chart-axis" x={x} y={PAD_T+cH+14} textAnchor="middle">{d.month}</text>
          </g>
        );
      })}
      {/* Target line */}
      <polyline points={linePts} className="rd-line-path" stroke="var(--warn)" strokeWidth="2.5" strokeDasharray="6,3"/>
      {slice.map((d,i)=>(
        <circle key={i} cx={getX(i)} cy={getY(d[metricB]||0)} r="3.5" fill="#fff" stroke="var(--warn)" strokeWidth="2.5"
          className="rd-line-dot"
          onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)}/>
      ))}
      {/* Tooltip */}
      {hovered!==null && (() => {
        const d = slice[hovered];
        const x = getX(hovered); const y2 = getY(d[metricA]||0);
        return (
          <g>
            <rect x={x-50} y={y2-46} width={100} height={40} rx="6" fill="var(--navy-d)" opacity=".95"/>
            <text x={x} y={y2-29} textAnchor="middle" fill="#fff" fontSize="9" fontFamily="'JetBrains Mono',monospace" fontWeight="700">{d.month}</text>
            <text x={x} y={y2-17} textAnchor="middle" fill="var(--cyan)" fontSize="9" fontFamily="'JetBrains Mono',monospace">
              {labelA}: {(d[metricA]/1000).toFixed(0)}K
            </text>
            <text x={x} y={y2-7} textAnchor="middle" fill="var(--warn)" fontSize="9" fontFamily="'JetBrains Mono',monospace">
              {labelB}: {(d[metricB]/1000).toFixed(0)}K
            </text>
          </g>
        );
      })()}
    </svg>
  );
}

/* ── UNITS LINE CHART ── */
function LineChart({ data, period=12 }) {
  const [hovered, setHovered] = useState(null);
  const slice = data.slice(-period);
  const maxV = Math.max(...slice.map(d => d.units));
  const minV = Math.min(...slice.map(d => d.units));
  const W=580, H=150, PAD_L=44, PAD_B=24, PAD_T=10;
  const cW = W-PAD_L; const cH = H-PAD_B-PAD_T;
  const getX = i => PAD_L + (i/(slice.length-1))*cW;
  const getY = v => PAD_T + cH - ((v-minV)/(maxV-minV||1))*cH;
  const pts = slice.map((d,i)=>`${getX(i)},${getY(d.units)}`).join(" ");
  const areaBot = `${PAD_L},${PAD_T+cH} ${pts} ${getX(slice.length-1)},${PAD_T+cH}`;

  return (
    <svg className="rd-line-chart" viewBox={`0 0 ${W} ${H}`} style={{overflow:"visible"}}>
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--cyan)" stopOpacity=".25"/>
          <stop offset="100%" stopColor="var(--cyan)" stopOpacity=".01"/>
        </linearGradient>
      </defs>
      {[0,0.5,1].map(g=>(
        <line key={g} className="rd-chart-grid" x1={PAD_L} y1={PAD_T+cH-g*cH} x2={W} y2={PAD_T+cH-g*cH} strokeDasharray="4,4" opacity=".4"/>
      ))}
      <line x1={PAD_L} y1={PAD_T+cH} x2={W} y2={PAD_T+cH} stroke="var(--grey)" strokeWidth="1"/>
      <polygon points={areaBot} fill="url(#lineGrad)"/>
      <polyline points={pts} className="rd-line-path" stroke="var(--cyan)" strokeWidth="2.5"/>
      {slice.map((d,i)=>(
        <g key={i}>
          <circle cx={getX(i)} cy={getY(d.units)} r={hovered===i?5:3.5} fill="#fff" stroke="var(--cyan)" strokeWidth="2.5"
            className="rd-line-dot" onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)}/>
          <text className="rd-chart-axis" x={getX(i)} y={PAD_T+cH+14} textAnchor="middle">{d.month}</text>
        </g>
      ))}
      {[0,0.5,1].map(g=>(
        <text key={g} className="rd-chart-axis" x={PAD_L-6} y={PAD_T+cH-g*cH+3} textAnchor="end">
          {Math.round(minV+g*(maxV-minV))}
        </text>
      ))}
      {hovered!==null && (()=>{
        const d=slice[hovered]; const x=getX(hovered); const y=getY(d.units);
        return (
          <g>
            <line x1={x} y1={PAD_T} x2={x} y2={PAD_T+cH} stroke="var(--cyan)" strokeWidth="1" strokeDasharray="4,2" opacity=".4"/>
            <rect x={x-40} y={y-38} width={80} height={30} rx="6" fill="var(--navy-d)" opacity=".95"/>
            <text x={x} y={y-22} textAnchor="middle" fill="rgba(255,255,255,.5)" fontSize="9" fontFamily="'JetBrains Mono',monospace">{d.month}</text>
            <text x={x} y={y-12} textAnchor="middle" fill="var(--cyan)" fontSize="10" fontWeight="700" fontFamily="'JetBrains Mono',monospace">{fmtN(d.units)} units</text>
          </g>
        );
      })()}
    </svg>
  );
}

/* ── AREA CHART (stock value) ── */
function AreaChart({ data }) {
  const W=340, H=110, PL=44, PB=20, PT=6;
  const cW=W-PL; const cH=H-PB-PT;
  const maxV=Math.max(...data.map(d=>d.stock));
  const getX=i=>PL+(i/(data.length-1))*cW;
  const getY=v=>PT+cH-(v/maxV)*cH;
  const pts=data.map((d,i)=>`${getX(i)},${getY(d.stock)}`).join(" ");
  const area=`${PL},${PT+cH} ${pts} ${getX(data.length-1)},${PT+cH}`;
  return(
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:110,overflow:"visible"}}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--purple)" stopOpacity=".25"/>
          <stop offset="100%" stopColor="var(--purple)" stopOpacity=".01"/>
        </linearGradient>
      </defs>
      {[0,0.5,1].map(g=>(
        <line key={g} x1={PL} y1={PT+cH-g*cH} x2={W} y2={PT+cH-g*cH} stroke="var(--grey)" strokeWidth="1" strokeDasharray="4,4" opacity=".4"/>
      ))}
      <polygon points={area} fill="url(#areaGrad)"/>
      <polyline points={pts} fill="none" stroke="var(--purple)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      {[0,0.5,1].map(g=>(
        <text key={g} x={PL-5} y={PT+cH-g*cH+3} textAnchor="end" fontSize="8" fontFamily="'JetBrains Mono',monospace" fill="var(--soft)">
          {((maxV*g)/1000000).toFixed(1)}M
        </text>
      ))}
      {data.map((d,i)=>(
        <text key={i} x={getX(i)} y={PT+cH+14} textAnchor="middle" fontSize="8" fontFamily="'JetBrains Mono',monospace" fill="var(--soft)">{d.month}</text>
      ))}
    </svg>
  );
}

/* ── DONUT CHART ── */
function DonutChart({ data, cx=90, cy=90, r=68, inner=44 }) {
  const [hovered, setHovered] = useState(null);
  const total = data.reduce((s,d)=>s+d.sales,0);
  let cumPct = 0;
  const segs = data.map((d,i) => {
    const p = d.sales/total;
    const start = cumPct; cumPct += p;
    return {...d, pct:p, start, i};
  });

  const arcPath = (cx,cy,r,startPct,endPct) => {
    const s=startPct*2*Math.PI-Math.PI/2;
    const e=endPct*2*Math.PI-Math.PI/2;
    const x1=cx+r*Math.cos(s), y1=cy+r*Math.sin(s);
    const x2=cx+r*Math.cos(e), y2=cy+r*Math.sin(e);
    const large=endPct-startPct>0.5?1:0;
    return `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`;
  };

  return (
    <svg viewBox="0 0 180 180" style={{width:180,height:180,flex:"0 0 180px"}}>
      <circle cx={cx} cy={cy} r={r+2} fill="var(--light)"/>
      {segs.map((s,i) => (
        <path key={i} d={arcPath(cx,cy,r,s.start,s.start+s.pct)}
          fill={CAT_COLOR[s.cat]||"var(--navy)"}
          opacity={hovered!==null&&hovered!==i?0.3:(hovered===i?1:0.82)}
          stroke="#fff" strokeWidth="2" style={{cursor:"pointer",transition:"opacity .18s"}}
          onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)}/>
      ))}
      <circle cx={cx} cy={cy} r={inner} fill="#fff"/>
      <text x={cx} y={cy-6} textAnchor="middle" fontSize="11" fontWeight="900" fill="var(--navy)" fontFamily="'JetBrains Mono',monospace">
        {hovered!==null?`${segs[hovered].pct*100|0}%`:"100%"}
      </text>
      <text x={cx} y={cy+8} textAnchor="middle" fontSize="8" fill="var(--muted)" fontFamily="'Sora',sans-serif">
        {hovered!==null?segs[hovered].cat:"By Category"}
      </text>
    </svg>
  );
}

/* ── AI PREDICTION CHART ── */
function AIPredChart({ data }) {
  const [hovered, setHovered] = useState(null);
  const W=560, H=180, PL=46, PB=26, PT=14;
  const cW=W-PL; const cH=H-PB-PT;
  const maxV=Math.max(...data.map(d=>Math.max(d.actual||0,d.predicted)));
  const getX=i=>PL+(i/(data.length-1))*cW;
  const getY=v=>PT+cH-(v/maxV)*cH;

  const actPts = data.filter(d=>d.actual!=null).map((d,i)=>`${getX(i)},${getY(d.actual)}`).join(" ");
  const predPts = data.map((d,i)=>`${getX(i)},${getY(d.predicted)}`).join(" ");

  const predArea = `${PL},${PT+cH} ${predPts} ${getX(data.length-1)},${PT+cH}`;

  return(
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:180,overflow:"visible"}}>
      <defs>
        <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6a1b9a" stopOpacity=".2"/>
          <stop offset="100%" stopColor="#6a1b9a" stopOpacity=".01"/>
        </linearGradient>
        <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--cyan)" stopOpacity=".15"/>
          <stop offset="100%" stopColor="var(--cyan)" stopOpacity=".01"/>
        </linearGradient>
      </defs>
      {[0,0.25,0.5,0.75,1].map(g=>(
        <g key={g}>
          <line x1={PL} y1={PT+cH-g*cH} x2={W} y2={PT+cH-g*cH} stroke="var(--grey)" strokeWidth="1" strokeDasharray="4,4" opacity=".5"/>
          <text x={PL-5} y={PT+cH-g*cH+3} textAnchor="end" fontSize="8" fontFamily="'JetBrains Mono',monospace" fill="var(--soft)">
            {Math.round(maxV*g)}
          </text>
        </g>
      ))}
      <line x1={PL} y1={PT+cH} x2={W} y2={PT+cH} stroke="var(--grey)" strokeWidth="1"/>
      {/* Dec forecast marker */}
      <line x1={getX(11)} y1={PT} x2={getX(11)} y2={PT+cH} stroke="var(--warn)" strokeWidth="1.5" strokeDasharray="4,3" opacity=".6"/>
      <text x={getX(11)} y={PT-2} textAnchor="middle" fontSize="8" fill="var(--warn)" fontFamily="'Sora',sans-serif" fontWeight="700">Forecast</text>
      {/* Predicted area + line */}
      <polygon points={predArea} fill="url(#predGrad)"/>
      <polyline points={predPts} fill="none" stroke="#6a1b9a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="8,3"/>
      {/* Actual area + line */}
      {actPts && <polyline points={actPts} fill="none" stroke="var(--cyan)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>}
      {/* Dots */}
      {data.map((d,i)=>(
        <g key={i} onMouseEnter={()=>setHovered(i)} onMouseLeave={()=>setHovered(null)}>
          {d.actual!=null&&<circle cx={getX(i)} cy={getY(d.actual)} r={hovered===i?5:3.5} fill="#fff" stroke="var(--cyan)" strokeWidth="2.5" style={{cursor:"pointer"}}/>}
          <circle cx={getX(i)} cy={getY(d.predicted)} r={hovered===i?4:3} fill="#fff" stroke="#6a1b9a" strokeWidth="2" style={{cursor:"pointer"}}/>
          <text x={getX(i)} y={PT+cH+14} textAnchor="middle" fontSize="8" fontFamily="'JetBrains Mono',monospace" fill="var(--soft)">{d.month}</text>
        </g>
      ))}
      {/* Tooltip */}
      {hovered!==null&&(()=>{
        const d=data[hovered]; const x=getX(hovered); const y=getY(Math.max(d.actual||0,d.predicted));
        const err=d.actual?Math.abs(d.actual-d.predicted)/d.actual*100:null;
        return(
          <g>
            <rect x={x-52} y={y-56} width={104} height={50} rx="7" fill="var(--navy-d)" opacity=".97"/>
            <text x={x} y={y-40} textAnchor="middle" fill="rgba(255,255,255,.6)" fontSize="9" fontFamily="'JetBrains Mono',monospace">{d.month} 2026</text>
            {d.actual!=null&&<text x={x} y={y-28} textAnchor="middle" fill="var(--cyan)" fontSize="9" fontWeight="700" fontFamily="'JetBrains Mono',monospace">Actual: {fmtN(d.actual)}</text>}
            <text x={x} y={d.actual!=null?y-16:y-28} textAnchor="middle" fill="#bf80ff" fontSize="9" fontFamily="'JetBrains Mono',monospace">Pred: {fmtN(d.predicted)}</text>
            {err!=null&&<text x={x} y={y-6} textAnchor="middle" fill={err<5?"#00ff88":err<10?"var(--warn)":"var(--danger)"} fontSize="8" fontFamily="'JetBrains Mono',monospace">Δ {err.toFixed(1)}%</text>}
          </g>
        );
      })()}
    </svg>
  );
}

/* ── ACCURACY RING ── */
function AccuracyRing({value=90}) {
  const r=58, cx=72, cy=72;
  const circ=2*Math.PI*r;
  const fill=(value/100)*circ;
  const color=value>=90?"var(--ok)":value>=80?"var(--warn)":"var(--danger)";
  return(
    <svg viewBox="0 0 144 144" style={{width:144,height:144}}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--grey)" strokeWidth="14"/>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="14"
        strokeDasharray={`${fill} ${circ}`} strokeDashoffset={circ/4} strokeLinecap="round"
        transform="rotate(-90 72 72)"/>
      <text x={cx} y={cy-6} textAnchor="middle" fontSize="22" fontWeight="900" fill="var(--navy)" fontFamily="'JetBrains Mono',monospace">{value}%</text>
      <text x={cx} y={cy+10} textAnchor="middle" fontSize="9" fill="var(--muted)" fontFamily="'Sora',sans-serif">Accuracy</text>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN EXPORT
══════════════════════════════════════════════════════════════ */
export default function ReportDashboard({user:propUser}) {
  const defUser = {name:"Dr. Arjuna Perera", initials:"AP", role:"admin"};
  const user = propUser ?? defUser;

  const [tab, setTab] = useState("overview");
  const [chartPeriod, setChartPeriod] = useState(12);
  const [chartMetric, setChartMetric] = useState("revenue"); // revenue | units

  /* Report filters */
  const [rpSearch, setRpSearch] = useState("");
  const [rpCat, setRpCat] = useState("all");
  const [rpStatus, setRpStatus] = useState("all");
  const [rpDateFrom, setRpDateFrom] = useState("");
  const [rpDateTo, setRpDateTo] = useState("");
  const [rpSort, setRpSort] = useState({col:"date",dir:"desc"});
  const [rpPage, setRpPage] = useState(1);
  const PER_PAGE = 10;

  const [toast, setToast] = useState(null);
  const fire = (msg,sub="",type="ok") => { setToast({msg,sub,type}); setTimeout(()=>setToast(null),3200); };

  /* Totals */
  const totalSales   = SALES_DATA.reduce((s,d)=>s+d.sales,0);
  const totalUnits   = SALES_DATA.reduce((s,d)=>s+d.units,0);
  const avgAccuracy  = Math.round(AI_DATA.filter(d=>d.actual).reduce((s,d)=>s+(100-Math.abs(d.actual-d.predicted)/d.actual*100),0)/AI_DATA.filter(d=>d.actual).length);
  const stockValue   = SALES_DATA[SALES_DATA.length-1].stock;
  const prevSales    = SALES_DATA.slice(-2,-1)[0].sales;
  const lastSales    = SALES_DATA.slice(-1)[0].sales;

  /* Filtered report rows */
  const filteredRows = useMemo(() => {
    let rows = [...ALL_REPORT_ROWS];
    if (rpSearch) {
      const lq = rpSearch.toLowerCase();
      rows = rows.filter(r => r.medicine.toLowerCase().includes(lq) || r.category.toLowerCase().includes(lq));
    }
    if (rpCat !== "all") rows = rows.filter(r => r.category === rpCat);
    if (rpStatus !== "all") rows = rows.filter(r => r.status === rpStatus);
    if (rpDateFrom) rows = rows.filter(r => r.dateISO >= rpDateFrom);
    if (rpDateTo)   rows = rows.filter(r => r.dateISO <= rpDateTo);
    rows.sort((a,b) => {
      const dir = rpSort.dir === "asc" ? 1 : -1;
      if(rpSort.col==="revenue") return (a.revenue-b.revenue)*dir;
      if(rpSort.col==="units")   return (a.units-b.units)*dir;
      if(rpSort.col==="date")    return a.dateISO.localeCompare(b.dateISO)*dir;
      if(rpSort.col==="medicine")return a.medicine.localeCompare(b.medicine)*dir;
      return 0;
    });
    return rows;
  }, [rpSearch, rpCat, rpStatus, rpDateFrom, rpDateTo, rpSort]);

  const totalPages = Math.ceil(filteredRows.length / PER_PAGE);
  const pageRows = filteredRows.slice((rpPage-1)*PER_PAGE, rpPage*PER_PAGE);

  const rpTotals = useMemo(() => ({
    revenue: filteredRows.reduce((s,r)=>s+r.revenue,0),
    units:   filteredRows.reduce((s,r)=>s+r.units,0),
    count:   filteredRows.length,
    avgRev:  filteredRows.length ? filteredRows.reduce((s,r)=>s+r.revenue,0)/filteredRows.length : 0,
  }), [filteredRows]);

  const sortToggle = col => {
    setRpSort(p => p.col===col ? {...p,dir:p.dir==="asc"?"desc":"asc"} : {col,dir:"desc"});
    setRpPage(1);
  };

  const exportCSV = () => {
    const hdr = ["ID","Date","Medicine","Category","Units","Price","Revenue","Stock","Status"];
    const rows = filteredRows.map(r=>[r.id,r.date,r.medicine,r.category,r.units,r.price,r.revenue,r.stock,r.status]);
    const csv = [hdr,...rows].map(r=>r.join(",")).join("\n");
    const blob = new Blob([csv],{type:"text/csv"});
    const a = document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="medipro_report.csv"; a.click();
    fire("CSV Exported","Report downloaded successfully","ok");
  };

  const exportPDF = () => {
    fire("PDF Export","PDF generation requires backend integration","warn");
  };

  /* ── SIDEBAR ── */
  const Sidebar = () => (
    <div className="rd-sb">
      <div className="rd-sb-logo">
        <Logo size={30}/>
        <div>
          <div className="rd-sb-logo-txt">Medi<span>Predict</span></div>
          <div className="rd-sb-logo-sub">Reports & Dashboard</div>
        </div>
      </div>
      <div className="rd-sb-nav">
        <div className="rd-sb-sec">DASHBOARD</div>
        {[
          {id:"overview",    label:"Executive Overview",  icon:"home"},
          {id:"predictions", label:"AI Predictions",      icon:"brain"},
          {id:"reports",     label:"Filterable Reports",  icon:"fileText"},
        ].map(n=>(
          <button key={n.id} className={`rd-sb-item${tab===n.id?" on":""}`} onClick={()=>setTab(n.id)}>
            <span className="rd-sb-ico"><Ic n={n.icon} s={16} c="currentColor"/></span>
            {n.label}
            {n.id==="predictions" && <span style={{marginLeft:"auto",fontSize:9,fontWeight:700,padding:"2px 6px",borderRadius:100,background:"linear-gradient(135deg,#6a1b9a,#0097a7)",color:"#fff"}}>AI</span>}
          </button>
        ))}
        <div className="rd-sb-sec">OTHER MODULES</div>
        {[
          {id:"medicine",  label:"Medicine Catalog", icon:"pill"},
          {id:"inventory", label:"Inventory",        icon:"box"},
          {id:"sales",     label:"Sales & Billing",  icon:"receipt"},
        ].map(n=>(
          <button key={n.id} className="rd-sb-item">
            <span className="rd-sb-ico"><Ic n={n.icon} s={16} c="currentColor"/></span>
            {n.label}
          </button>
        ))}
      </div>
      <div className="rd-sb-bot">
        <div className="rd-sb-stats">
          <div className="rd-sb-mini"><div className="rd-sb-mini-v">{fmtM(totalSales).replace("Rs.","")}</div><div className="rd-sb-mini-l">Total Sales</div></div>
          <div className="rd-sb-mini"><div className="rd-sb-mini-v" style={{color:"var(--cyan)"}}>{avgAccuracy}%</div><div className="rd-sb-mini-l">AI Acc.</div></div>
        </div>
        <div className="rd-sb-user">
          <div className="rd-sb-av">{user.initials}</div>
          <div><div className="rd-sb-un">{user.name.split(" ").slice(0,2).join(" ")}</div><div className="rd-sb-ur">{user.role==="admin"?"Administrator":"Staff"}</div></div>
        </div>
      </div>
    </div>
  );

  /* ── TOPBAR ── */
  const Topbar = () => {
    const labels = {overview:"Executive Overview",predictions:"AI Predictions",reports:"Filterable Reports"};
    return (
      <div className="rd-topbar">
        <div className="rd-tb-left">
          <div className="rd-tb-bc">Reports & Dashboard <span style={{color:"var(--grey)",margin:"0 6px"}}>›</span> <b>{labels[tab]}</b></div>
          <div className="rd-tb-div"/>
          <div className="rd-tb-search">
            <span className="rd-tb-search-ic"><Ic n="search" s={12}/></span>
            <input placeholder="Search reports…" value={rpSearch} onChange={e=>setRpSearch(e.target.value)}/>
          </div>
        </div>
        <div className="rd-tb-right">
          <div className="rd-tb-chip">
            <Ic n="bell" s={13}/>
            <span style={{width:6,height:6,borderRadius:"50%",background:"var(--danger)",display:"inline-block"}}/>
          </div>
          <div className="rd-tb-chip active" onClick={exportCSV}><Ic n="download" s={13}/>Export</div>
          <div className="rd-tb-div"/>
          <div className="rd-tb-profile">
            <div className="rd-tb-av">{user.initials}</div>
            <div><div className="rd-tb-name">{user.name.split(" ").slice(0,2).join(" ")}</div><span className="rd-tb-role">{user.role}</span></div>
            <Ic n="chevronD" s={12} c="var(--muted)"/>
          </div>
        </div>
      </div>
    );
  };

  /* ── TAB BAR ── */
  const TabBar = () => (
    <div className="rd-tabs">
      {[
        {id:"overview",    label:"Executive Overview", icon:"home"},
        {id:"predictions", label:"AI Predictions",     icon:"brain", badge:"AI"},
        {id:"reports",     label:"Filterable Reports",  icon:"fileText"},
      ].map(t=>(
        <button key={t.id} className={`rd-tab${tab===t.id?" on":""}`} onClick={()=>setTab(t.id)}>
          <Ic n={t.icon} s={14} c="currentColor"/>
          {t.label}
          {t.badge && <span className="rd-tab-ai">{t.badge}</span>}
        </button>
      ))}
    </div>
  );

  /* ══════════════ OVERVIEW TAB ══════════════ */
  const OverviewTab = () => (
    <div>
      {/* KPI Row */}
      <div className="rd-kpis fu">
        {[
          {ico:"💰", v:fmtM(totalSales),   l:"Total Revenue (YTD)", sub:`Target: ${fmtM(SALES_DATA.reduce((s,d)=>s+d.target,0))}`, up:true,  delta:pct(lastSales,prevSales), bg:"rgba(10,42,94,.07)"},
          {ico:"📦", v:fmtN(totalUnits),   l:"Units Sold (YTD)",    sub:"Across all categories",                                  up:true,  delta:8.4,  bg:"var(--ok-pale)"},
          {ico:"🏪", v:fmtM(stockValue),   l:"Stock Value",         sub:"Current inventory worth",                                up:false, delta:2.1,  bg:"var(--purple-pale)"},
          {ico:"🎯", v:`${avgAccuracy}%`,  l:"AI Accuracy",         sub:"Prediction vs Actual",                                   up:true,  delta:1.8,  bg:"var(--cyan-pale)"},
        ].map((k,i)=>(
          <div className="rd-kpi" key={i} style={{animationDelay:`${i*.06}s`}}>
            <div className="rd-kpi-top">
              <div className="rd-kpi-ico" style={{background:k.bg}}>{k.ico}</div>
              <span className={`rd-kpi-badge ${k.up?"up":"down"}`}>
                {k.up?<Ic n="trendUp" s={11} c="var(--ok)"/>:<Ic n="trendDown" s={11} c="var(--danger)"/>}
                {k.delta}%
              </span>
            </div>
            <div className="rd-kpi-v">{k.v}</div>
            <div className="rd-kpi-l">{k.l}</div>
            <div className="rd-kpi-sub">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Main charts */}
      <div className="rd-charts-row fu1">
        <div className="rd-chart-card">
          <div className="rd-chart-hdr">
            <div>
              <div className="rd-chart-ttl">Sales Performance</div>
              <div className="rd-chart-sub">Monthly revenue vs. target • Last {chartPeriod} months</div>
            </div>
            <div style={{display:"flex",gap:10,alignItems:"center"}}>
              <div className="rd-chart-legend">
                <div className="rd-leg-item"><div className="rd-leg-dot" style={{background:"var(--navy)"}}/> Revenue</div>
                <div className="rd-leg-item"><div className="rd-leg-dash" style={{background:"var(--warn)"}}/> Target</div>
              </div>
              <div className="rd-chart-ctrl">
                {[6,9,12].map(p=><button key={p} className={`rd-ctrl-btn${chartPeriod===p?" on":""}`} onClick={()=>setChartPeriod(p)}>{p}M</button>)}
              </div>
            </div>
          </div>
          <ComboChart data={SALES_DATA} metricA="sales" metricB="target" period={chartPeriod}/>
        </div>
        {/* Category donut */}
        <div className="rd-chart-card">
          <div className="rd-chart-hdr">
            <div>
              <div className="rd-chart-ttl">Revenue by Category</div>
              <div className="rd-chart-sub">Full year breakdown</div>
            </div>
          </div>
          <div className="rd-donut-wrap">
            <DonutChart data={CAT_SALES}/>
            <div className="rd-donut-leg">
              {CAT_SALES.slice(0,5).map((c,i)=>(
                <div className="rd-donut-row" key={i}>
                  <div className="rd-donut-dot" style={{background:CAT_COLOR[c.cat]||"var(--navy)"}}/>
                  <span style={{fontSize:11,fontWeight:700,color:"var(--navy)"}}>{c.cat}</span>
                  <span className="rd-donut-pct">{c.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="rd-bottom-row fu2">
        {/* Stock value area */}
        <div className="rd-chart-card">
          <div className="rd-chart-hdr">
            <div>
              <div className="rd-chart-ttl">Stock Value Trend</div>
              <div className="rd-chart-sub">Inventory value over the year</div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:11,color:"var(--purple)",fontWeight:700}}>
                {fmtM(SALES_DATA[0].stock)} → {fmtM(SALES_DATA[SALES_DATA.length-1].stock)}
              </span>
              <span style={{fontSize:10,fontWeight:700,padding:"2px 7px",borderRadius:100,background:"var(--danger-pale)",color:"var(--danger)"}}>
                ↓ {pct(SALES_DATA[SALES_DATA.length-1].stock, SALES_DATA[0].stock)}%
              </span>
            </div>
          </div>
          <AreaChart data={SALES_DATA}/>
        </div>
        {/* Units line */}
        <div className="rd-chart-card">
          <div className="rd-chart-hdr">
            <div>
              <div className="rd-chart-ttl">Units Sold Trend</div>
              <div className="rd-chart-sub">Monthly unit volume</div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div className="rd-chart-legend">
                <div className="rd-leg-item"><div className="rd-leg-dot" style={{background:"var(--cyan)"}}/> Units</div>
              </div>
            </div>
          </div>
          <LineChart data={SALES_DATA} period={chartPeriod}/>
        </div>
      </div>

      {/* Category bars + top performers */}
      <div className="rd-bottom-row fu3">
        <div className="rd-chart-card">
          <div className="rd-chart-hdr">
            <div><div className="rd-chart-ttl">Category Revenue Breakdown</div><div className="rd-chart-sub">Full year</div></div>
          </div>
          {CAT_SALES.map((c,i)=>{
            const maxCat=CAT_SALES[0].sales;
            return(
              <div key={i} style={{marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span style={{fontSize:12,fontWeight:700,color:"var(--navy)"}}>{c.cat}</span>
                  <span style={{display:"flex",gap:8,alignItems:"center"}}>
                    <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",fontWeight:700,color:"var(--navy)"}}>{fmtK(c.sales)}</span>
                    <span style={{fontSize:10,fontWeight:700,padding:"1px 6px",borderRadius:100,background:c.growth>0?"var(--ok-pale)":"var(--danger-pale)",color:c.growth>0?"var(--ok)":"var(--danger)"}}>
                      {c.growth>0?"+":""}{c.growth}%
                    </span>
                  </span>
                </div>
                <div style={{height:6,background:"var(--grey)",borderRadius:4,overflow:"hidden"}}>
                  <div style={{height:"100%",borderRadius:4,width:`${c.sales/maxCat*100}%`,background:CAT_COLOR[c.cat]||"var(--navy)",transition:"width .6s ease"}}/>
                </div>
              </div>
            );
          })}
        </div>
        <div className="rd-chart-card">
          <div className="rd-chart-hdr">
            <div><div className="rd-chart-ttl">Top Performing Medicines</div><div className="rd-chart-sub">By estimated stock value</div></div>
          </div>
          {[
            {name:"Insulin Glargine",cat:"Diabetic",  rev:40700, emoji:"💉"},
            {name:"Salbutamol Inhaler",cat:"Respiratory",rev:10640,emoji:"🫁"},
            {name:"Multivitamin Complex",cat:"Supplement",rev:12285,emoji:"🌿"},
            {name:"Azithromycin 500mg",cat:"Antibiotic",rev:11760,emoji:"🔬"},
            {name:"Atorvastatin 10mg",cat:"Cardiac",  rev:13300, emoji:"❤️"},
          ].map((p,i)=>{
            const maxRev=40700;
            return(
              <div className="rd-perf-row" key={i}>
                <div className="rd-perf-ico" style={{background:catBg(p.cat)}}>{p.emoji}</div>
                <div style={{flex:1}}>
                  <div className="rd-perf-name">{p.name}</div>
                  <div className="rd-perf-cat">{p.cat}</div>
                  <div className="rd-perf-bar" style={{width:`${p.rev/maxRev*100}%`,background:CAT_COLOR[p.cat]||"var(--navy)"}}/>
                </div>
                <div style={{textAlign:"right"}}>
                  <div className="rd-perf-rev">{fmtK(p.rev)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  /* ══════════════ AI PREDICTIONS TAB ══════════════ */
  const PredictionsTab = () => {
    const urgentCount = AI_MEDICINE_PREDICTIONS.filter(m=>m.reorder_by).length;
    return (
      <div>
        {/* Hero */}
        <div className="ai-hero fu">
          <div className="ai-badge ai-badge-live"><span className="ai-badge-dot"/>LIVE MODEL</div>
          <div className="ai-hero-ttl">🧠 AI Demand Forecasting Engine</div>
          <div className="ai-hero-sub">Powered by MediPredict ML · Trained on 24 months of historical data · Updated daily</div>
          <div className="ai-hero-stats">
            {[
              {v:`${avgAccuracy}%`,l:"Model Accuracy"},
              {v:"11/12",l:"Months Tracked"},
              {v:urgentCount,l:"Reorder Alerts"},
              {v:"Dec 2026",l:"Forecast Through"},
            ].map((s,i)=>(
              <div className="ai-hero-stat" key={i}>
                <div className="ai-hero-v">{s.v}</div>
                <div className="ai-hero-l">{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart + accuracy ring */}
        <div className="ai-chart-row fu1">
          <div className="ai-chart-card">
            <div className="rd-chart-hdr">
              <div>
                <div className="rd-chart-ttl">Predicted vs Actual Units Sold</div>
                <div className="rd-chart-sub">Dec 2026 forecast shown in purple dashed · Actual in cyan</div>
              </div>
              <div className="rd-chart-legend">
                <div className="rd-leg-item"><div className="rd-leg-dash" style={{background:"var(--cyan)"}}/> Actual</div>
                <div className="rd-leg-item"><div className="rd-leg-dash" style={{background:"#6a1b9a",borderTop:"3px dashed #6a1b9a",height:0,display:"block"}}/> Predicted</div>
              </div>
            </div>
            <AIPredChart data={AI_DATA}/>
          </div>
          <div className="ai-chart-card" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
            <div style={{fontSize:11,fontWeight:700,color:"var(--soft)",textTransform:"uppercase",letterSpacing:".5px",marginBottom:4,textAlign:"center"}}>Model Performance</div>
            <AccuracyRing value={avgAccuracy}/>
            <div className="ai-legend-grid" style={{width:"100%",marginTop:10}}>
              {[
                {l:"Avg Error",v:"4.2%"},
                {l:"Confidence",v:"90%"},
                {l:"Training Data",v:"24mo"},
                {l:"Features",v:"18"},
              ].map((x,i)=>(
                <div className="ai-leg-card" key={i}>
                  <div className="ai-leg-v">{x.v}</div>
                  <div className="ai-leg-l">{x.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Demand index bar chart */}
        <div className="ai-chart-card fu2" style={{marginBottom:16}}>
          <div className="rd-chart-hdr">
            <div><div className="rd-chart-ttl">Demand Index by Month</div><div className="rd-chart-sub">Relative demand strength · Base = 72 (Jan)</div></div>
          </div>
          <svg viewBox="0 0 660 100" style={{width:"100%",height:100}}>
            <defs>
              <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--cyan)" stopOpacity=".9"/>
                <stop offset="100%" stopColor="var(--navy)" stopOpacity=".9"/>
              </linearGradient>
            </defs>
            {AI_DATA.map((d,i)=>{
              const maxDI=130; const W=660/AI_DATA.length;
              const bW=W*0.55; const x=i*W+(W-bW)/2;
              const bH=Math.max((d.demand_index/maxDI)*75,2);
              const y=80-bH;
              const isFuture=d.actual==null;
              return(
                <g key={i}>
                  <rect x={x} y={y} width={bW} height={bH} rx="3"
                    fill={isFuture?"rgba(106,27,154,.4)":"url(#demandGrad)"} opacity={isFuture?.7:1}/>
                  <text x={x+bW/2} y={y-3} textAnchor="middle" fontSize="7" fontWeight="700"
                    fontFamily="'JetBrains Mono',monospace" fill={d.demand_index>100?"var(--ok)":"var(--muted)"}>
                    {d.demand_index}
                  </text>
                  <text x={x+bW/2} y="96" textAnchor="middle" fontSize="7" fontFamily="'JetBrains Mono',monospace" fill="var(--soft)">{d.month}</text>
                </g>
              );
            })}
            <line x1="0" y1="80" x2="660" y2="80" stroke="var(--grey)" strokeWidth="1"/>
          </svg>
        </div>

        {/* Per-medicine predictions */}
        <div className="ai-pred-table fu3">
          <div className="ai-pt-hdr">
            <div className="ai-pt-ttl">Medicine-Level Demand Predictions</div>
            <span style={{fontSize:11,fontWeight:700,padding:"4px 12px",borderRadius:100,background:"var(--danger-pale)",color:"var(--danger)"}}>
              {urgentCount} reorder alerts
            </span>
          </div>
          <div className="ai-pt-row ai-pt-head" style={{fontWeight:700}}>
            <div>Medicine</div><div>Current</div><div>Predicted</div><div>Trend</div><div>Confidence</div><div>Reorder By</div>
          </div>
          {AI_MEDICINE_PREDICTIONS.map((m,i)=>(
            <div className="ai-pt-row" key={i}>
              <div className="ai-med-cell">
                <div className="ai-med-ico" style={{background:catBg(m.category)}}>{
                  {Analgesic:"💊",Antibiotic:"🔬",Supplement:"🌿",Antacid:"🧪",Diabetic:"💉",Cardiac:"❤️",Antihistamine:"🌸",Respiratory:"🫁"}[m.category]
                }</div>
                <div><div className="ai-med-name">{m.name}</div><div className="ai-med-cat">{m.category}</div></div>
              </div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:13,color:"var(--navy)"}}>{m.current}</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,fontSize:13,color:m.trend==="up"?"var(--ok)":"var(--danger)"}}>{m.predicted}</div>
              <div>
                {m.trend==="up"
                  ? <span className="ai-trend-up"><Ic n="trendUp" s={13} c="var(--ok)"/>+{m.predicted-m.current}</span>
                  : <span className="ai-trend-down"><Ic n="trendDown" s={13} c="var(--danger)"/>{m.predicted-m.current}</span>
                }
              </div>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:"var(--navy)",fontFamily:"'JetBrains Mono',monospace"}}>{m.confidence}%</div>
                <div className="ai-conf-bar"><div className="ai-conf-fill" style={{width:`${m.confidence}%`}}/></div>
              </div>
              <div>
                {m.reorder_by
                  ? <span className="ai-reorder urgent"><Ic n="bell" s={10} c="var(--danger)"/> {m.reorder_by}</span>
                  : <span className="ai-reorder none"><Ic n="check" s={10} c="var(--ok)"/> On track</span>
                }
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  /* ══════════════ REPORTS TAB ══════════════ */
  const ReportsTab = () => (
    <div>
      {/* Toolbar */}
      <div className="rp-toolbar fu">
        <div className="rp-filter-group">
          <div className="rp-search">
            <span className="rp-search-ic"><Ic n="search" s={13}/></span>
            <input placeholder="Search medicine or category…" value={rpSearch} onChange={e=>{setRpSearch(e.target.value);setRpPage(1);}}/>
          </div>
          <select className="rp-sel" value={rpCat} onChange={e=>{setRpCat(e.target.value);setRpPage(1);}}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c=><option key={c}>{c}</option>)}
          </select>
          <select className="rp-sel" value={rpStatus} onChange={e=>{setRpStatus(e.target.value);setRpPage(1);}}>
            <option value="all">All Status</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
          </select>
          <input type="date" className="rp-inp" value={rpDateFrom} onChange={e=>{setRpDateFrom(e.target.value);setRpPage(1);}} title="From date"/>
          <input type="date" className="rp-inp" value={rpDateTo} onChange={e=>{setRpDateTo(e.target.value);setRpPage(1);}} title="To date"/>
          <button className="rp-exp-btn" style={{background:"none",border:"1.5px solid var(--grey)",color:"var(--navy)",borderRadius:9,padding:"9px 14px",cursor:"pointer",fontSize:12,fontWeight:700}}
            onClick={()=>{setRpSearch("");setRpCat("all");setRpStatus("all");setRpDateFrom("");setRpDateTo("");setRpPage(1);}}>
            Clear
          </button>
        </div>
        <div className="rp-export-group">
          <button className="rp-exp-btn rp-exp-csv" onClick={exportCSV}><Ic n="download" s={13} c="white"/>CSV</button>
          <button className="rp-exp-btn rp-exp-pdf" onClick={exportPDF}><Ic n="fileText" s={13} c="white"/>PDF</button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="rp-summary fu1">
        {[
          {v:`Rs.${(rpTotals.revenue/1000).toFixed(1)}K`, l:"Total Revenue"},
          {v:fmtN(rpTotals.units), l:"Total Units"},
          {v:fmtN(rpTotals.count), l:"Records Found"},
          {v:`Rs.${(rpTotals.avgRev).toFixed(0)}`, l:"Avg Revenue/Sale"},
        ].map((s,i)=>(
          <div className="rp-sum-card" key={i}>
            <div className="rp-sum-v">{s.v}</div>
            <div className="rp-sum-l">{s.l}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rp-table-wrap fu2">
        <div className="rp-table-hdr">
          <div className="rp-table-ttl">Transaction Report</div>
          <div className="rp-table-cnt">{filteredRows.length} records · Page {rpPage} of {totalPages}</div>
        </div>
        {pageRows.length===0?(
          <div className="rd-empty"><div className="rd-empty-ico">📋</div><div className="rd-empty-txt">No records match your filters</div><div className="rd-empty-sub">Try clearing some filters.</div></div>
        ):(
          <>
            <table className="rp-table">
              <thead>
                <tr>
                  {[
                    {col:"date",   label:"Date"},
                    {col:"medicine", label:"Medicine"},
                    {col:"category", label:"Category"},
                    {col:"units",  label:"Units"},
                    {col:"price",  label:"Unit Price"},
                    {col:"revenue",label:"Revenue"},
                    {col:"stock",  label:"Stock Left"},
                    {col:"status", label:"Status"},
                  ].map(h=>(
                    <th key={h.col} onClick={()=>sortToggle(h.col)} style={{cursor:"pointer",userSelect:"none"}}>
                      <div style={{display:"flex",alignItems:"center",gap:4}}>
                        {h.label}
                        {rpSort.col===h.col
                          ? <Ic n={rpSort.dir==="asc"?"sortAsc":"sortDesc"} s={10} c="var(--navy)"/>
                          : <span style={{opacity:.2}}><Ic n="sortAsc" s={10}/></span>}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map(r=>(
                  <tr key={r.id}>
                    <td style={{color:"var(--muted)",fontFamily:"'JetBrains Mono',monospace",fontSize:11}}>{r.date}</td>
                    <td>
                      <div style={{fontWeight:700,color:"var(--navy)",fontSize:12}}>{r.medicine}</div>
                    </td>
                    <td>
                      <span style={{fontSize:10,fontWeight:700,padding:"2px 7px",borderRadius:100,background:catBg(r.category),color:CAT_COLOR[r.category]||"var(--navy)"}}>{r.category}</span>
                    </td>
                    <td style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,color:"var(--navy)"}}>{r.units}</td>
                    <td style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:"var(--muted)"}}>Rs.{r.price}</td>
                    <td style={{fontFamily:"'JetBrains Mono',monospace",fontWeight:700,color:"var(--navy)"}}>Rs.{r.revenue.toLocaleString()}</td>
                    <td style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:r.stock<50?"var(--warn)":"var(--muted)"}}>{r.stock}</td>
                    <td><span className={r.status==="Completed"?"rp-status-ok":"rp-status-pend"}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Pagination */}
            <div className="rp-page">
              <div className="rp-page-info">Showing {(rpPage-1)*PER_PAGE+1}–{Math.min(rpPage*PER_PAGE,filteredRows.length)} of {filteredRows.length}</div>
              <div className="rp-page-btns">
                <button className="rp-page-btn" onClick={()=>setRpPage(p=>Math.max(1,p-1))} disabled={rpPage===1}>
                  <Ic n="chevronL" s={12}/>
                </button>
                {Array.from({length:Math.min(5,totalPages)},(_,i)=>{
                  const pg=totalPages<=5?i+1:rpPage<=3?i+1:rpPage>=totalPages-2?totalPages-4+i:rpPage-2+i;
                  return(
                    <button key={pg} className={`rp-page-btn${rpPage===pg?" on":""}`} onClick={()=>setRpPage(pg)}>{pg}</button>
                  );
                })}
                <button className="rp-page-btn" onClick={()=>setRpPage(p=>Math.min(totalPages,p+1))} disabled={rpPage===totalPages}>
                  <Ic n="chevronR" s={12}/>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  /* ══ RENDER ══ */
  return (
    <>
      <style>{CSS}</style>
      <div className="rd-app">
        <Sidebar/>
        <div className="rd-main">
          <Topbar/>
          <TabBar/>
          <div className="rd-body">
            {tab==="overview"    && <OverviewTab/>}
            {tab==="predictions" && <PredictionsTab/>}
            {tab==="reports"     && <ReportsTab/>}
          </div>
        </div>
      </div>

      {/* TOAST */}
      {toast && (
        <div className="rd-toast">
          <div className="rd-toast-i" style={{background:toast.type==="ok"?"var(--ok-pale)":toast.type==="warn"?"var(--warn-pale)":"var(--danger-pale)"}}>
            <Ic n={toast.type==="ok"?"check":toast.type==="warn"?"bell":"x"} s={14}
              c={toast.type==="ok"?"var(--ok)":toast.type==="warn"?"var(--warn)":"var(--danger)"}/>
          </div>
          <div><div className="rd-toast-m">{toast.msg}</div>{toast.sub&&<div className="rd-toast-s">{toast.sub}</div>}</div>
        </div>
      )}
    </>
  );
}
