import { useState, useMemo, useEffect } from "react";
import { useInventory } from "../contexts/InventoryContext";

/* ═══════════════════════════════════════════════════════════════
   SALES & BILLING — STANDALONE MODULE  v2
   Self-contained · no props needed · <SalesBilling />
   Tabs: POS  ·  Billing & Checkout  ·  Transaction History
═══════════════════════════════════════════════════════════════ */

/* ─── medicine list is now retrieved from inventory context */


const CATS = ["All","Analgesic","Antibiotic","Diabetic","Cardiac","Gastric","Antihistamine","Supplement","Respiratory"];
const CAT_CLR = {
  Analgesic:"#e53935",Antibiotic:"#6a1b9a",Diabetic:"#0097a7",
  Cardiac:"#c62828",  Gastric:"#558b2f",   Antihistamine:"#f59e0b",
  Supplement:"#1565c0",Respiratory:"#00838f",
};

/* ─── Sample Transaction History ────────────────────────────── */
const INIT_TXN = [
  { id:1, bill:"BL-10041", date:"26 Feb 2026", time:"09:14 AM", patient:"Mr. Kamal Perera",          items:[{name:"Paracetamol 500mg",qty:2,price:35.00},{name:"Vitamin C 500mg",qty:1,price:60.00}],        subtotal:130.00,tax:13.00,total:143.00, pay:"Cash",      status:"completed" },
  { id:2, bill:"BL-10040", date:"26 Feb 2026", time:"08:52 AM", patient:"Mrs. Sandhya De Silva",     items:[{name:"Metformin 500mg",qty:3,price:75.00},{name:"Atorvastatin 10mg",qty:1,price:185.00}],        subtotal:410.00,tax:41.00,total:451.00, pay:"Card",      status:"completed" },
  { id:3, bill:"BL-10039", date:"25 Feb 2026", time:"04:31 PM", patient:"Walk-in Customer",          items:[{name:"Cetirizine 10mg",qty:1,price:28.00},{name:"Cough Syrup 100ml",qty:1,price:112.00}],        subtotal:140.00,tax:14.00,total:154.00, pay:"Cash",      status:"completed" },
  { id:4, bill:"BL-10038", date:"25 Feb 2026", time:"02:10 PM", patient:"Mr. Nimal Jayasena",        items:[{name:"Amlodipine 5mg",qty:2,price:135.00},{name:"Aspirin 75mg",qty:1,price:30.00}],              subtotal:300.00,tax:30.00,total:330.00, pay:"Card",      status:"completed" },
  { id:5, bill:"BL-10037", date:"25 Feb 2026", time:"11:05 AM", patient:"Ms. Priya Weerasinghe",     items:[{name:"Insulin Glargine",qty:1,price:670.00}],                                                    subtotal:670.00,tax:67.00,total:737.00, pay:"Insurance", status:"completed" },
  { id:6, bill:"BL-10036", date:"24 Feb 2026", time:"03:20 PM", patient:"Walk-in Customer",          items:[{name:"Omeprazole 20mg",qty:2,price:98.00},{name:"Ranitidine 150mg",qty:1,price:48.00}],          subtotal:244.00,tax:24.40,total:268.40,pay:"Cash",       status:"completed" },
  { id:7, bill:"BL-10035", date:"24 Feb 2026", time:"10:44 AM", patient:"Mr. Thilak Samarawickrama", items:[{name:"Amoxicillin 250mg",qty:2,price:120.00},{name:"B-Complex Tablet",qty:1,price:57.00}],       subtotal:297.00,tax:29.70,total:326.70,pay:"Cash",       status:"completed" },
  { id:8, bill:"BL-10034", date:"23 Feb 2026", time:"05:15 PM", patient:"Mrs. Kamala Rathnayake",    items:[{name:"Ciprofloxacin 500mg",qty:1,price:165.00},{name:"Ibuprofen 400mg",qty:2,price:52.00}],      subtotal:269.00,tax:26.90,total:295.90,pay:"Cash",       status:"refunded"  },
];

/* ─── Helpers ────────────────────────────────────────────────── */
const mkBill  = () => "BL-" + String(Math.floor(Math.random()*90000)+10000);
const fmtTime = d => d.toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"});
const fmtDate = d => d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
const TAX_RATE = 0.10;

/* ─── Icons ──────────────────────────────────────────────────── */
const IC = {
  search:   <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  plus:     <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  minus:    <line x1="5" y1="12" x2="19" y2="12"/>,
  x:        <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  check:    <polyline points="20 6 9 17 4 12"/>,
  receipt:  <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="15" y2="13"/></>,
  chart:    <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
  cart:     <><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.99-1.61L23 6H6"/></>,
  users:    <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>,
  money:    <><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
  trend:    <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
  printer:  <><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></>,
  trash:    <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></>,
  ai:       <><path d="M12 2a10 10 0 110 20 10 10 0 010-20z"/><path d="M12 8v4l3 3"/></>,
};
const Ic = ({ n, s=16, c="currentColor" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{IC[n]}</svg>
);

/* ─── CSS ────────────────────────────────────────────────────── */
const CSS = `
/* ── Module shell ── */
.sb2-shell{display:flex;flex-direction:column;height:calc(100vh - 62px);overflow:hidden;font-family:'Sora',sans-serif}

/* ── Tab nav ── */
.sb2-nav{display:flex;align-items:stretch;background:#fff;border-bottom:2px solid var(--grey);padding:0 24px;flex-shrink:0}
.sb2-tab{display:flex;align-items:center;gap:8px;padding:0 22px;height:52px;font-size:13px;font-weight:700;color:var(--muted);background:none;border:none;cursor:pointer;position:relative;transition:color .15s;white-space:nowrap}
.sb2-tab:hover{color:var(--navy)}
.sb2-tab.on{color:var(--navy)}
.sb2-tab.on::after{content:'';position:absolute;bottom:-2px;left:0;right:0;height:2.5px;background:linear-gradient(90deg,var(--navy),var(--cyan));border-radius:2px 2px 0 0}
.sb2-badge{min-width:18px;height:18px;padding:0 5px;border-radius:100px;font-size:10px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;background:rgba(10,42,94,.1);color:var(--navy);transition:all .15s}
.sb2-tab.on .sb2-badge{background:var(--navy);color:#fff}
.sb2-badge.hot{background:var(--danger-pale);color:var(--danger)}
.sb2-tab.on .sb2-badge.hot{background:var(--danger);color:#fff}

/* ══════════════ POS ══════════════ */
.pos-wrap{display:flex;flex:1;overflow:hidden;background:#f4f7fb}

/* Left catalogue */
.pos-cat{width:260px;flex-shrink:0;background:#fff;border-right:1px solid var(--grey);display:flex;flex-direction:column;overflow:hidden}
.pos-cat-hdr{padding:16px 16px 12px;border-bottom:1px solid var(--grey);flex-shrink:0}
.pos-cat-title{font-size:12px;font-weight:800;color:var(--navy);text-transform:uppercase;letter-spacing:.7px;margin-bottom:10px}
.pos-cat-list{flex:1;overflow-y:auto;padding:8px}
.pos-cat-list::-webkit-scrollbar{width:4px}
.pos-cat-list::-webkit-scrollbar-thumb{background:var(--grey);border-radius:2px}
.cat-item{display:flex;align-items:center;gap:9px;padding:9px 10px;border-radius:9px;cursor:pointer;transition:all .14s;border:1.5px solid transparent}
.cat-item:hover{background:rgba(10,42,94,.04)}
.cat-item.on{background:rgba(10,42,94,.06);border-color:rgba(10,42,94,.12)}
.cat-item-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0}
.cat-item-name{font-size:12px;font-weight:700;color:var(--navy)}
.cat-item-count{font-size:10px;color:var(--muted);margin-left:auto;font-weight:600}

/* Centre medicine grid */
.pos-meds{flex:1;overflow-y:auto;padding:18px}
.pos-meds::-webkit-scrollbar{width:4px}
.pos-meds::-webkit-scrollbar-thumb{background:var(--grey);border-radius:2px}
.pos-srch-row{display:flex;gap:10px;margin-bottom:14px}
.pos-srch{flex:1;position:relative}
.pos-srch-ic{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.pos-srch-inp{width:100%;padding:10px 14px 10px 38px;border:1.5px solid var(--grey);border-radius:10px;font-size:13px;font-family:'Sora',sans-serif;outline:none;transition:border-color .2s;background:#fff;color:var(--navy)}
.pos-srch-inp:focus{border-color:var(--navy)}
.meds-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
.med-card{background:#fff;border:1.5px solid var(--grey);border-radius:13px;padding:14px;cursor:pointer;transition:all .17s;position:relative;overflow:hidden;user-select:none}
.med-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:var(--color,var(--grey));opacity:0;transition:opacity .17s}
.med-card:hover{border-color:var(--cyan);box-shadow:0 6px 20px rgba(10,42,94,.1);transform:translateY(-2px)}
.med-card:hover::before{opacity:1}
.med-card.in-cart{border-color:var(--cyan);background:rgba(0,188,212,.03)}
.med-card.in-cart::before{opacity:1}
.med-card.oos{opacity:.45;cursor:not-allowed;pointer-events:none}
.med-cat-dot{width:8px;height:8px;border-radius:50%;display:inline-block;margin-right:5px}
.med-cat-lbl{font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.4px;margin-bottom:8px;display:flex;align-items:center}
.med-name{font-size:12px;font-weight:800;color:var(--navy);line-height:1.35;margin-bottom:2px}
.med-sku{font-size:9px;color:var(--soft);margin-bottom:8px;font-weight:600}
.med-price{font-size:16px;font-weight:900;color:var(--navy);letter-spacing:-.03em}
.med-unit{font-size:10px;color:var(--muted);font-weight:500;margin-left:3px}
.med-foot{display:flex;align-items:center;justify-content:space-between;margin-top:9px}
.med-stk{font-size:9px;font-weight:700;padding:2px 7px;border-radius:100px}
.stk-ok {background:rgba(67,160,71,.1);color:#2e7d32}
.stk-low{background:rgba(245,158,11,.1);color:#b45309}
.stk-oos{background:var(--danger-pale);color:var(--danger)}
.med-add-btn{width:26px;height:26px;border-radius:7px;background:var(--navy);color:#fff;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .14s;flex-shrink:0}
.med-add-btn:hover{background:var(--cyan-d);transform:scale(1.1)}
.in-cart-tick{position:absolute;top:8px;right:8px;width:18px;height:18px;background:var(--cyan);border-radius:50%;display:flex;align-items:center;justify-content:center}

/* Right cart */
.pos-cart{width:320px;flex-shrink:0;background:#fff;border-left:1px solid var(--grey);display:flex;flex-direction:column}
.cart-top{padding:15px 16px 12px;border-bottom:1px solid var(--grey);display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.cart-title{font-size:14px;font-weight:800;color:var(--navy);display:flex;align-items:center;gap:8px}
.cart-bubble{width:22px;height:22px;border-radius:50%;background:var(--navy);color:#fff;font-size:10px;font-weight:800;display:flex;align-items:center;justify-content:center}
.cart-clear{font-size:11px;font-weight:700;color:var(--danger);background:none;border:none;cursor:pointer;padding:3px 8px;border-radius:6px;transition:background .14s}
.cart-clear:hover{background:var(--danger-pale)}
.cart-items{flex:1;overflow-y:auto;padding:8px 12px}
.cart-items::-webkit-scrollbar{width:3px}
.cart-items::-webkit-scrollbar-thumb{background:var(--grey);border-radius:2px}
.cart-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;height:160px;gap:7px;color:var(--soft)}
.cart-empty-ico{font-size:32px;opacity:.25}
.ci{display:flex;align-items:flex-start;gap:8px;padding:9px 0;border-bottom:1px solid var(--grey)}
.ci:last-child{border-bottom:none}
.ci-body{flex:1;min-width:0}
.ci-name{font-size:11px;font-weight:700;color:var(--navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:1px}
.ci-sub{font-size:9px;color:var(--soft);font-weight:600}
.ci-row{display:flex;align-items:center;justify-content:space-between;margin-top:6px}
.qty-row{display:flex;align-items:center;gap:4px}
.qty-btn{width:20px;height:20px;border-radius:5px;border:1.5px solid var(--grey);background:#fff;color:var(--navy);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .13s;line-height:1;padding:0}
.qty-btn:hover{border-color:var(--navy);background:var(--navy);color:#fff}
.qty-n{font-size:12px;font-weight:800;color:var(--navy);min-width:16px;text-align:center}
.ci-total{font-size:12px;font-weight:800;color:var(--navy)}
.ci-del{background:none;border:none;cursor:pointer;color:var(--danger);opacity:.5;transition:opacity .13s;flex-shrink:0;padding:1px}
.ci-del:hover{opacity:1}
.cart-foot{padding:12px 14px;border-top:1px solid var(--grey);flex-shrink:0}
.sum-line{display:flex;justify-content:space-between;padding:3px 0;font-size:12px;color:var(--muted)}
.sum-val{font-weight:700;color:var(--navy)}
.sum-total{border-top:2px solid var(--grey);margin-top:8px;padding-top:9px;font-size:15px;font-weight:900;color:var(--navy);display:flex;justify-content:space-between}
.btn-checkout{width:100%;padding:13px;background:linear-gradient(135deg,var(--navy),var(--navy-l));border:none;border-radius:10px;color:#fff;font-size:13px;font-weight:800;cursor:pointer;margin-top:11px;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:8px}
.btn-checkout:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 6px 22px rgba(10,42,94,.3)}
.btn-checkout:disabled{background:var(--grey);color:var(--soft);cursor:not-allowed;box-shadow:none}

/* ══════════════ CHECKOUT ══════════════ */
.co-wrap{flex:1;overflow-y:auto;padding:24px 28px;display:flex;gap:22px;align-items:flex-start}
.co-wrap::-webkit-scrollbar{width:5px}
.co-wrap::-webkit-scrollbar-thumb{background:var(--grey);border-radius:3px}
.co-left{flex:1;min-width:0;display:flex;flex-direction:column;gap:16px}
.co-right{width:300px;flex-shrink:0;display:flex;flex-direction:column;gap:14px}

/* Receipt card */
.rcpt{background:#fff;border:1px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:0 6px 28px rgba(10,42,94,.09)}
.rcpt-hdr{background:linear-gradient(140deg,#071d42 0%,#0a2a5e 55%,#0d3880 100%);padding:24px 28px;text-align:center;position:relative;overflow:hidden}
.rcpt-hdr::before{content:'';position:absolute;top:-60px;right:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(0,188,212,.15),transparent 60%)}
.rcpt-ph-name{font-size:19px;font-weight:900;color:#fff;letter-spacing:-.02em;margin-bottom:3px;position:relative}
.rcpt-ph-addr{font-size:11px;color:rgba(255,255,255,.45);margin-bottom:1px;position:relative}
.rcpt-ph-tel{font-size:10px;color:rgba(255,255,255,.3);position:relative}
.rcpt-meta{display:grid;grid-template-columns:repeat(4,1fr);padding:12px 20px;background:rgba(10,42,94,.025);border-bottom:1px dashed var(--grey)}
.rm{text-align:center}
.rm-l{font-size:8px;color:var(--soft);font-weight:700;letter-spacing:.8px;text-transform:uppercase;margin-bottom:2px}
.rm-v{font-size:11px;font-weight:800;color:var(--navy)}
.rcpt-patient{padding:12px 20px;border-bottom:1px solid var(--grey)}
.rp-label{font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:var(--soft);margin-bottom:6px}
.rp-inp{width:100%;padding:9px 12px;border:1.5px solid var(--grey);border-radius:9px;font-size:13px;font-family:'Sora',sans-serif;outline:none;color:var(--navy);transition:border-color .18s}
.rp-inp:focus{border-color:var(--cyan)}
.rcpt-items{padding:12px 20px}
.ri-head{display:grid;grid-template-columns:1fr 48px 70px 72px;gap:6px;padding-bottom:8px;border-bottom:2px solid var(--navy);font-size:8px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px}
.ri-row{display:grid;grid-template-columns:1fr 48px 70px 72px;gap:6px;padding:7px 0;border-bottom:1px dashed var(--grey);font-size:12px;align-items:center}
.ri-row:last-child{border-bottom:none}
.ri-name{font-weight:600;color:var(--navy);font-size:11px}
.ri-c{text-align:center;color:var(--muted);font-weight:600}
.ri-r{text-align:right;color:var(--muted);font-weight:600}
.ri-bold{text-align:right;font-weight:800;color:var(--navy)}
.rcpt-totals{padding:12px 20px;border-top:2px dashed var(--grey)}
.rt{display:flex;justify-content:space-between;padding:3px 0;font-size:12px}
.rt-l{color:var(--muted)}
.rt-v{font-weight:700;color:var(--navy)}
.rt.grand{border-top:2px solid var(--navy);padding-top:10px;margin-top:7px}
.rt.grand .rt-l{font-size:14px;font-weight:800;color:var(--navy)}
.rt.grand .rt-v{font-size:17px;font-weight:900;color:var(--navy);letter-spacing:-.02em}
.rcpt-foot{padding:12px 20px;border-top:1px solid var(--grey);background:rgba(10,42,94,.018);text-align:center}
.rcpt-thanks{font-size:12px;font-weight:700;color:var(--navy);margin-bottom:2px}
.rcpt-note{font-size:9px;color:var(--soft)}

/* Payment box */
.pay-box{background:#fff;border:1.5px solid var(--grey);border-radius:14px;padding:16px 18px}
.pay-title{font-size:12px;font-weight:800;color:var(--navy);margin-bottom:12px;text-transform:uppercase;letter-spacing:.5px}
.pay-methods{display:flex;gap:7px;margin-bottom:12px}
.pay-btn{flex:1;padding:10px 6px;border:2px solid var(--grey);border-radius:9px;cursor:pointer;text-align:center;font-size:12px;font-weight:700;color:var(--muted);background:#fff;transition:all .14s}
.pay-btn.on{border-color:var(--navy);background:var(--navy);color:#fff}
.pay-btn:hover:not(.on){border-color:var(--navy);color:var(--navy)}
.cash-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:7px}
.cash-lbl{font-size:11px;color:var(--muted);font-weight:600}
.cash-inp{width:120px;padding:8px 11px;border:1.5px solid var(--grey);border-radius:8px;font-size:13px;font-weight:700;color:var(--navy);font-family:'Sora',sans-serif;outline:none;text-align:right;transition:border-color .18s}
.cash-inp:focus{border-color:var(--navy)}
.change-row{display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px dashed var(--grey);margin-top:4px}
.change-lbl{font-size:11px;font-weight:700;color:var(--navy)}
.change-val{font-size:14px;font-weight:900}
.empty-cart-msg{background:var(--light);border:1.5px dashed var(--grey);border-radius:14px;padding:40px;text-align:center;color:var(--muted)}
.btn-confirm{width:100%;padding:13px;background:linear-gradient(135deg,#166534,#14532d);border:none;border-radius:10px;color:#fff;font-size:14px;font-weight:800;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 4px 16px rgba(0,80,0,.2)}
.btn-confirm:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 24px rgba(0,80,0,.28)}
.btn-confirm:disabled{background:var(--grey);color:var(--soft);box-shadow:none;cursor:not-allowed}
.btn-print{width:100%;padding:10px;background:#fff;border:1.5px solid var(--grey);border-radius:10px;color:var(--muted);font-size:12px;font-weight:700;cursor:pointer;transition:all .18s;display:flex;align-items:center;justify-content:center;gap:7px}
.btn-print:hover{border-color:var(--navy);color:var(--navy)}
.co-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:var(--soft);padding:60px}
.co-empty-ico{font-size:44px;opacity:.25}

/* ══════════════ HISTORY ══════════════ */
.hist-wrap{flex:1;overflow-y:auto;padding:22px 26px;display:flex;flex-direction:column;gap:16px}
.hist-wrap::-webkit-scrollbar{width:5px}
.hist-wrap::-webkit-scrollbar-thumb{background:var(--grey);border-radius:3px}
.h-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}
.hsc{background:#fff;border:1.5px solid var(--grey);border-radius:14px;padding:16px 18px;position:relative;overflow:hidden;transition:box-shadow .18s}
.hsc:hover{box-shadow:0 5px 18px rgba(10,42,94,.09)}
.hsc::before{content:'';position:absolute;top:0;left:0;right:0;height:3px}
.hsc.navy::before{background:linear-gradient(90deg,var(--navy),var(--navy-l))}
.hsc.green::before{background:linear-gradient(90deg,#43a047,#66bb6a)}
.hsc.cyan::before{background:linear-gradient(90deg,var(--cyan-d),var(--cyan))}
.hsc.amber::before{background:linear-gradient(90deg,#f59e0b,#fbbf24)}
.hsc-ico{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;margin-bottom:12px}
.hsc-v{font-size:22px;font-weight:900;color:var(--navy);letter-spacing:-.04em;margin-bottom:2px;line-height:1}
.hsc-l{font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--soft)}
.h-ctrl{display:flex;gap:10px;align-items:center}
.h-srch{position:relative;flex:1}
.h-srch-ic{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.h-srch-inp{width:100%;padding:10px 14px 10px 38px;border:1.5px solid var(--grey);border-radius:10px;font-size:13px;font-family:'Sora',sans-serif;outline:none;transition:border-color .2s;background:#fff;color:var(--navy)}
.h-srch-inp:focus{border-color:var(--navy)}
.h-fsel{padding:10px 14px;border:1.5px solid var(--grey);border-radius:10px;font-size:12px;font-family:'Sora',sans-serif;font-weight:600;color:var(--navy);background:#fff;outline:none;cursor:pointer}
.h-fsel:focus{border-color:var(--navy)}
.h-tcard{background:#fff;border:1.5px solid var(--grey);border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(10,42,94,.05)}
.htcard-hdr{display:flex;align-items:center;justify-content:space-between;padding:13px 18px;border-bottom:1px solid var(--grey)}
.htcard-title{font-size:13px;font-weight:800;color:var(--navy)}
.htcard-cnt{font-size:11px;color:var(--muted);font-weight:600;background:var(--light);padding:3px 10px;border-radius:100px}
.h-tbl{width:100%;border-collapse:collapse}
.h-tbl th{padding:9px 13px;text-align:left;font-size:9px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.6px;background:var(--light);border-bottom:1px solid var(--grey)}
.h-tbl td{padding:11px 13px;font-size:12px;color:var(--navy);border-bottom:1px solid var(--grey);vertical-align:middle}
.h-tbl tr:last-child td{border-bottom:none}
.h-tbl tr:hover td{background:rgba(10,42,94,.016);cursor:default}
.bill-no{font-weight:800;font-size:11px;font-family:monospace;letter-spacing:.4px;color:var(--navy)}
.pay-chip{display:inline-flex;align-items:center;font-size:9px;font-weight:700;padding:2px 8px;border-radius:100px;white-space:nowrap}
.pc-cash{background:rgba(67,160,71,.1);color:#2e7d32}
.pc-card{background:rgba(21,101,192,.1);color:#1565c0}
.pc-ins{background:rgba(106,27,154,.1);color:#6a1b9a}
.stat-chip{font-size:9px;font-weight:700;padding:2px 8px;border-radius:100px;display:inline-block}
.sc-done{background:rgba(67,160,71,.1);color:#2e7d32}
.sc-ref {background:var(--danger-pale);color:var(--danger)}
.h-total{font-weight:800;font-size:13px}
.ai-tag{display:inline-flex;align-items:center;gap:4px;font-size:9px;font-weight:700;padding:2px 7px;border-radius:100px;background:rgba(0,188,212,.1);color:var(--cyan-d);border:1px solid rgba(0,188,212,.2)}
.btn-view{background:var(--light);border:1.5px solid var(--grey);border-radius:7px;padding:5px 11px;font-size:10px;font-weight:700;color:var(--navy);cursor:pointer;transition:all .14s}
.btn-view:hover{background:var(--navy);color:#fff;border-color:var(--navy)}
.h-no-res{text-align:center;padding:44px;color:var(--soft)}

/* ── Receipt view modal ── */
.modal-ov{position:fixed;inset:0;background:rgba(10,42,94,.45);z-index:2000;display:flex;align-items:center;justify-content:center;padding:20px;animation:fadeUp .18s ease both}
.modal-box{background:#fff;border-radius:20px;max-width:500px;width:100%;max-height:90vh;overflow-y:auto;box-shadow:0 28px 80px rgba(10,42,94,.3);animation:pop .22s ease both}
.modal-close{width:100%;padding:13px;background:var(--light);border:none;border-top:1px solid var(--grey);font-size:12px;font-weight:700;color:var(--muted);cursor:pointer;transition:background .14s}
.modal-close:hover{background:var(--grey)}

/* ── Sale toast ── */
.sale-toast{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#166534,#14532d);color:#fff;padding:13px 26px;border-radius:12px;font-size:13px;font-weight:700;display:flex;align-items:center;gap:9px;box-shadow:0 8px 28px rgba(0,80,0,.28);animation:fadeUp .3s ease both;z-index:3000;white-space:nowrap}
`;

/* ─── ReceiptCard (shared between Checkout + Modal) ──────────── */
function ReceiptCard({ r, patient, setPatient, editable=false, now, billNo }) {
  const now2  = now  || new Date();
  const bill  = billNo || r?.bill || "—";
  const items = r?.items || [];
  const sub   = r?.subtotal ?? items.reduce((s,i)=>s+i.price*i.qty,0);
  const tax   = r?.tax     ?? sub*TAX_RATE;
  const total = r?.total   ?? sub+tax;
  const pat   = r?.patient ?? "";

  return (
    <div className="rcpt">
      <div className="rcpt-hdr">
        <div className="rcpt-ph-name">MediPredict Pro Pharmacy</div>
        <div className="rcpt-ph-addr">No. 42, Galle Road, Colombo 03, Sri Lanka</div>
        <div className="rcpt-ph-tel">Tel: +94 11 234 5678 · medipredict@pharmacy.lk</div>
      </div>
      <div className="rcpt-meta">
        <div className="rm"><div className="rm-l">Bill No.</div><div className="rm-v" style={{fontFamily:"monospace"}}>{bill}</div></div>
        <div className="rm"><div className="rm-l">Date</div><div className="rm-v">{fmtDate(now2)}</div></div>
        <div className="rm"><div className="rm-l">Time</div><div className="rm-v">{fmtTime(now2)}</div></div>
        <div className="rm"><div className="rm-l">Cashier</div><div className="rm-v">Staff</div></div>
      </div>
      <div className="rcpt-patient">
        <div className="rp-label">Patient / Customer</div>
        {editable
          ? <input className="rp-inp" placeholder="Walk-in Customer"
              value={patient} onChange={e=>setPatient(e.target.value)}/>
          : <div style={{fontSize:13,fontWeight:700,color:"var(--navy)",marginTop:4}}>{pat||"Walk-in Customer"}</div>
        }
      </div>
      <div className="rcpt-items">
        <div className="ri-head"><span>Item</span><span style={{textAlign:"center"}}>Qty</span><span style={{textAlign:"right"}}>Unit</span><span style={{textAlign:"right"}}>Amount</span></div>
        {items.map((it,i)=>(
          <div key={i} className="ri-row">
            <span className="ri-name">{it.name}</span>
            <span className="ri-c">{it.qty}</span>
            <span className="ri-r">LKR {it.price.toFixed(2)}</span>
            <span className="ri-bold">LKR {(it.price*it.qty).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="rcpt-totals">
        <div className="rt"><span className="rt-l">Subtotal</span><span className="rt-v">LKR {sub.toFixed(2)}</span></div>
        <div className="rt"><span className="rt-l">VAT (10%)</span><span className="rt-v">LKR {tax.toFixed(2)}</span></div>
        <div className="rt grand"><span className="rt-l">TOTAL DUE</span><span className="rt-v">LKR {total.toFixed(2)}</span></div>
      </div>
      <div className="rcpt-foot">
        <div className="rcpt-thanks">Thank you for visiting MediPredict Pro Pharmacy!</div>
        <div className="rcpt-note">Computer-generated receipt · No signature required</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ROOT COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function SalesBilling() {
  const [view,      setView]      = useState("pos");
  const [cart,      setCart]      = useState([]);
  const [search,    setSearch]    = useState("");
  const [cat,       setCat]       = useState("All");
  const [patient,   setPatient]   = useState("");
  const [payMethod, setPayMethod] = useState("Cash");
  const [cashGiven, setCashGiven] = useState("");
  const [txns,      setTxns]      = useState(INIT_TXN);
  const [txnQ,      setTxnQ]      = useState("");
  const [txnFilter, setTxnFilter] = useState("all");
  const [viewRec,   setViewRec]   = useState(null);
  const [saleDone,  setSaleDone]  = useState(false);
  // inventory context provides current medicine list and helpers
  const { items: meds, recordSale, refresh } = useInventory();
  const [billNo]                  = useState(mkBill());
  const now = new Date();

  /* ── Derived ── */
  const subtotal   = cart.reduce((s,i)=>s+i.price*i.qty,0);
  const taxAmt     = subtotal*TAX_RATE;
  const grandTotal = subtotal+taxAmt;
  const cashNum    = parseFloat(cashGiven.replace(/[^0-9.]/g,""))||0;
  const change     = cashNum-grandTotal;

  const cartIds = new Set(cart.map(i=>i._id));

  const filteredMeds = useMemo(() =>
    meds.filter(m => {
      const q = search.toLowerCase();
      return (m.name.toLowerCase().includes(q) || m.sku.toLowerCase().includes(q))
          && (cat === "All" || m.category === cat || m.cat === cat);
    }),
  [search, cat, meds]);

  const catCounts = useMemo(() => {
    const c = {};
    meds.forEach(m => {
      const key = m.category || m.cat;
      c[key] = (c[key] || 0) + 1;
    });
    return c;
  }, [meds]);

  const todayStr   = fmtDate(now);
  const todayTxns  = txns.filter(t=>t.date===todayStr);
  const todayRev   = todayTxns.reduce((s,t)=>s+t.total,0);
  const allRev     = txns.reduce((s,t)=>s+t.total,0);
  const avgBill    = txns.length ? allRev/txns.length : 0;

  const filteredTxns = useMemo(()=>
    txns.filter(t=>{
      const q=txnQ.toLowerCase();
      const matchQ = t.patient.toLowerCase().includes(q)||t.bill.toLowerCase().includes(q)||t.date.includes(q);
      const matchF = txnFilter==="all" || t.status===txnFilter || t.pay.toLowerCase()===txnFilter;
      return matchQ && matchF;
    })
  ,[txns,txnQ,txnFilter]);

  /* ── Cart ops ── */
  const addToCart = med => {
    if (!med.stock) return;
    setCart(p => {
      const ex = p.find(i => i._id === med._id);
      if (ex) return p.map(i => i._id === med._id ? { ...i, qty: Math.min(i.qty + 1, med.stock) } : i);
      return [...p, { ...med, qty: 1 }];
    });
  };
  const updateQty = (id, qty) => {
    if (qty < 1) { setCart(p => p.filter(i => i._id !== id)); return; }
    setCart(p => p.map(i => i._id === id ? { ...i, qty: Math.min(qty, i.stock) } : i));
  };

  /* ── Confirm sale ── */
  const confirmSale = async () => {
    // prepare payload for backend (medicine id and qty)
    const payloadItems = cart.map(i => ({ medicine: i._id, qty: i.qty }));
    try {
      await recordSale(payloadItems);
    } catch (err) {
      console.error(err);
      alert('Failed to record sale');
      return;
    }

    const t = {
      id: Date.now(), bill: billNo,
      date: fmtDate(now), time: fmtTime(now),
      patient: patient || "Walk-in Customer",
      items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      subtotal, tax: taxAmt, total: grandTotal,
      pay: payMethod, status: "completed",
    };
    setTxns(p => [t, ...p]);
    setSaleDone(true);
    setCart([]); setPatient(""); setCashGiven(""); setPayMethod("Cash");
    setView("pos");
    setTimeout(() => setSaleDone(false), 3500);
  };

  const TABS = [
    { id:"pos",      icon:"cart",    label:"POS",              badge:cart.length||null, hot:false },
    { id:"checkout", icon:"receipt", label:"Billing & Checkout",badge:cart.length||null, hot:cart.length>0 },
    { id:"history",  icon:"chart",   label:"Transaction History",badge:txns.length,      hot:false },
  ];

  return (
    <div className="sb2-shell">
      <style>{CSS}</style>

      {/* ══ TAB BAR ══ */}
      <div className="sb2-nav">
        {TABS.map(t=>(
          <button key={t.id} className={`sb2-tab${view===t.id?" on":""}`} onClick={()=>setView(t.id)}>
            <Ic n={t.icon} s={14}/>
            {t.label}
            {t.badge > 0 && <span className={`sb2-badge${t.hot?" hot":""}`}>{t.badge}</span>}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════
          POS — POINT OF SALE
      ══════════════════════════════════════════ */}
      {view==="pos" && (
        <div className="pos-wrap">

          {/* Left: Category sidebar */}
          <div className="pos-cat">
            <div className="pos-cat-hdr">
              <div className="pos-cat-title">Categories</div>
            </div>
            <div className="pos-cat-list">
              {["All",...Object.keys(CAT_CLR)].map(c=>(
                <div key={c} className={`cat-item${cat===c?" on":""}`} onClick={()=>setCat(c)}>
                  <span className="cat-item-dot" style={{background:c==="All"?"var(--navy)":CAT_CLR[c]}}/>
                  <span className="cat-item-name">{c}</span>
                  <span className="cat-item-count">{c==="All"?meds.length:catCounts[c]||0}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Centre: Medicine grid */}
          <div className="pos-meds">
            <div className="pos-srch-row">
              <div className="pos-srch">
                <span className="pos-srch-ic"><Ic n="search" s={14}/></span>
                <input className="pos-srch-inp" placeholder="Search medicine name or SKU…"
                  value={search} onChange={e=>setSearch(e.target.value)}/>
              </div>
            </div>
            {filteredMeds.length===0
              ? <div style={{textAlign:"center",padding:"48px",color:"var(--soft)"}}>
                  <div style={{fontSize:28,opacity:.25,marginBottom:8}}>💊</div>
                  <div style={{fontSize:13,fontWeight:700}}>No medicines match</div>
                </div>
              : <div className="meds-grid">
                  {filteredMeds.map(m=>{
                    const category = m.category || m.cat;
                    const clr = CAT_CLR[category]||"#0a2a5e";
                    const inCart = cartIds.has(m._id);
                    const threshold = m.threshold || 20;
                    const stkCls = m.stock===0?"stk-oos":m.stock<=threshold?"stk-low":"stk-ok";
                    const stkTxt = m.stock===0?"Out of stock":m.stock<=threshold?`Low: ${m.stock}`:m.stock+" left";
                    return (
                      <div key={m._id}
                        className={`med-card${inCart?" in-cart":""}${m.stock===0?" oos":""}`}
                        style={{"--color":clr}}
                        onClick={()=>addToCart(m)}>
                        {inCart && <div className="in-cart-tick"><Ic n="check" s={9} c="#fff"/></div>}
                        <div className="med-cat-lbl" style={{color:clr}}>
                          <span className="med-cat-dot" style={{background:clr}}/>
                          {category}
                        </div>
                        <div className="med-name">{m.name}</div>
                        <div className="med-sku">{m.sku}</div>
                        <div>
                          <span className="med-price">LKR {m.price.toFixed(2)}</span>
                          <span className="med-unit">/{m.unit}</span>
                        </div>
                        <div className="med-foot">
                          <span className={`med-stk ${stkCls}`}>{stkTxt}</span>
                          <button className="med-add-btn"
                            onClick={e=>{e.stopPropagation();addToCart(m);}}>
                            <Ic n="plus" s={12} c="#fff"/>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
            }
          </div>

          {/* Right: Cart */}
          <div className="pos-cart">
            <div className="cart-top">
              <span className="cart-title">
                <Ic n="cart" s={15}/>Cart
                <span className="cart-bubble">{cart.length}</span>
              </span>
              {cart.length>0 &&
                <button className="cart-clear" onClick={()=>setCart([])}>Clear all</button>}
            </div>
            <div className="cart-items">
              {cart.length===0
                ? <div className="cart-empty">
                    <div className="cart-empty-ico">🛒</div>
                    <div style={{fontSize:13,fontWeight:700}}>Cart is empty</div>
                    <div style={{fontSize:11}}>Click any medicine to add</div>
                  </div>
                : cart.map(item=>(
                    <div key={item.id} className="ci">
                      <div className="ci-body">
                        <div className="ci-name">{item.name}</div>
                        <div className="ci-sub">{item.sku} · {item.unit}</div>
                        <div className="ci-row">
                          <div className="qty-row">
                            <button className="qty-btn" onClick={()=>updateQty(item.id,item.qty-1)}>−</button>
                            <span className="qty-n">{item.qty}</span>
                            <button className="qty-btn" onClick={()=>updateQty(item.id,item.qty+1)}>+</button>
                          </div>
                          <span className="ci-total">LKR {(item.price*item.qty).toFixed(2)}</span>
                        </div>
                      </div>
                      <button className="ci-del" onClick={()=>setCart(p=>p.filter(i=>i.id!==item.id))}>
                        <Ic n="x" s={13}/>
                      </button>
                    </div>
                  ))
              }
            </div>
            <div className="cart-foot">
              <div className="sum-line"><span>Subtotal</span><span className="sum-val">LKR {subtotal.toFixed(2)}</span></div>
              <div className="sum-line"><span>VAT (10%)</span><span className="sum-val">LKR {taxAmt.toFixed(2)}</span></div>
              <div className="sum-total"><span>Total</span><span>LKR {grandTotal.toFixed(2)}</span></div>
              <button className="btn-checkout" disabled={cart.length===0} onClick={()=>setView("checkout")}>
                Proceed to Checkout <Ic n="receipt" s={14} c="#fff"/>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          BILLING & CHECKOUT
      ══════════════════════════════════════════ */}
      {view==="checkout" && (
        cart.length===0
          ? <div className="co-empty">
              <div className="co-empty-ico">🧾</div>
              <div style={{fontSize:16,fontWeight:700,color:"var(--navy)"}}>No items in cart</div>
              <div style={{fontSize:13,color:"var(--muted)",marginBottom:16}}>Go to POS and add medicines first</div>
              <button className="btn-checkout" style={{width:"auto",padding:"11px 28px"}} onClick={()=>setView("pos")}>
                Open POS <Ic n="cart" s={14} c="#fff"/>
              </button>
            </div>
          : <div className="co-wrap">

              {/* Left: Receipt preview */}
              <div className="co-left">
                <ReceiptCard
                  r={{items:cart.map(i=>({name:i.name,qty:i.qty,price:i.price}))}}
                  patient={patient} setPatient={setPatient}
                  editable={true} now={now} billNo={billNo}/>
              </div>

              {/* Right: Payment */}
              <div className="co-right">
                <div className="pay-box">
                  <div className="pay-title">Payment Method</div>
                  <div className="pay-methods">
                    {["Cash","Card","Insurance"].map(m=>(
                      <div key={m} className={`pay-btn${payMethod===m?" on":""}`}
                        onClick={()=>setPayMethod(m)}>{m}</div>
                    ))}
                  </div>

                  {payMethod==="Cash" && (
                    <div>
                      <div className="cash-row">
                        <span className="cash-lbl">Total Due</span>
                        <span style={{fontWeight:900,fontSize:14,color:"var(--navy)"}}>LKR {grandTotal.toFixed(2)}</span>
                      </div>
                      <div className="cash-row">
                        <span className="cash-lbl">Cash Received (LKR)</span>
                        <input className="cash-inp" type="number" min="0"
                          placeholder="0.00" value={cashGiven}
                          onChange={e=>setCashGiven(e.target.value)}/>
                      </div>
                      {cashNum>=grandTotal && (
                        <div className="change-row">
                          <span className="change-lbl">Change to Return</span>
                          <span className="change-val" style={{color:"var(--ok)"}}>LKR {change.toFixed(2)}</span>
                        </div>
                      )}
                      {cashNum>0 && cashNum<grandTotal && (
                        <div className="change-row">
                          <span className="change-lbl">Short by</span>
                          <span className="change-val" style={{color:"var(--danger)"}}>LKR {(grandTotal-cashNum).toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button className="btn-confirm"
                  disabled={payMethod==="Cash" && cashGiven!=="" && cashNum<grandTotal}
                  onClick={confirmSale}>
                  <Ic n="check" s={16} c="#fff"/> Confirm &amp; Save Receipt
                </button>
                <button className="btn-print">
                  <Ic n="printer" s={14}/> Print Receipt
                </button>
              </div>
            </div>
      )}

      {/* ══════════════════════════════════════════
          TRANSACTION HISTORY
      ══════════════════════════════════════════ */}
      {view==="history" && (
        <div className="hist-wrap">

          {/* Stats */}
          <div className="h-stats">
            {[
              { v:todayTxns.length,        l:"Today's Sales",    bg:"rgba(10,42,94,.07)",    ic:"receipt", c:"var(--navy)",  cls:"navy"  },
              { v:"LKR "+todayRev.toFixed(2), l:"Today's Revenue", bg:"rgba(67,160,71,.1)",   ic:"money",   c:"var(--ok)",    cls:"green" },
              { v:txns.length,              l:"Total Transactions",bg:"var(--cyan-pale)",     ic:"users",   c:"var(--cyan-d)",cls:"cyan"  },
              { v:"LKR "+avgBill.toFixed(2),l:"Avg. Bill Value",  bg:"rgba(245,158,11,.1)",  ic:"trend",   c:"var(--warn)",  cls:"amber" },
            ].map(s=>(
              <div key={s.l} className={`hsc ${s.cls}`}>
                <div className="hsc-ico" style={{background:s.bg}}><Ic n={s.ic} s={17} c={s.c}/></div>
                <div className="hsc-v">{s.v}</div>
                <div className="hsc-l">{s.l}</div>
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="h-ctrl">
            <div className="h-srch">
              <span className="h-srch-ic"><Ic n="search" s={14}/></span>
              <input className="h-srch-inp" placeholder="Search by bill, patient, or date…"
                value={txnQ} onChange={e=>setTxnQ(e.target.value)}/>
            </div>
            <select className="h-fsel" value={txnFilter} onChange={e=>setTxnFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="completed">Completed</option>
              <option value="refunded">Refunded</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="insurance">Insurance</option>
            </select>
          </div>

          {/* Table */}
          <div className="h-tcard">
            <div className="htcard-hdr">
              <span className="htcard-title">Sales Log — AI Demand Data</span>
              <span className="htcard-cnt">{filteredTxns.length} records</span>
            </div>
            <table className="h-tbl">
              <thead>
                <tr>
                  <th>Bill No.</th>
                  <th>Date & Time</th>
                  <th>Patient</th>
                  <th>Items Sold</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>AI Tag</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTxns.length===0
                  ? <tr><td colSpan={9}><div className="h-no-res"><div style={{fontSize:24,opacity:.25,marginBottom:8}}>🔍</div><div style={{fontSize:13,fontWeight:700}}>No transactions match</div></div></td></tr>
                  : filteredTxns.map(t=>{
                      const aiTag = t.items.some(i=>i.name.includes("Insulin")||i.name.includes("Metformin"))?"Diabetic Pattern"
                                  : t.items.some(i=>i.name.includes("Aspirin")||i.name.includes("Losartan"))?"Cardiac Pattern"
                                  : t.total>500 ? "High-Value" : "Regular";
                      return (
                        <tr key={t.id}>
                          <td><span className="bill-no">{t.bill}</span></td>
                          <td>
                            <div style={{fontWeight:700,fontSize:11}}>{t.date}</div>
                            <div style={{color:"var(--muted)",fontSize:10}}>{t.time}</div>
                          </td>
                          <td style={{fontWeight:600,fontSize:12}}>{t.patient}</td>
                          <td>
                            {t.items.slice(0,2).map((it,i)=>(
                              <div key={i} style={{fontSize:10,color:"var(--muted)"}}>{it.name} ×{it.qty}</div>
                            ))}
                            {t.items.length>2 && <div style={{fontSize:9,color:"var(--cyan-d)",fontWeight:700}}>+{t.items.length-2} more</div>}
                          </td>
                          <td><span className="h-total">LKR {t.total.toFixed(2)}</span></td>
                          <td>
                            <span className={`pay-chip ${t.pay==="Cash"?"pc-cash":t.pay==="Card"?"pc-card":"pc-ins"}`}>
                              {t.pay}
                            </span>
                          </td>
                          <td><span className={`stat-chip ${t.status==="completed"?"sc-done":"sc-ref"}`}>{t.status}</span></td>
                          <td><span className="ai-tag"><Ic n="ai" s={9} c="var(--cyan-d)"/>{aiTag}</span></td>
                          <td><button className="btn-view" onClick={()=>setViewRec(t)}>View</button></td>
                        </tr>
                      );
                    })
                }
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Receipt view modal ── */}
      {viewRec && (
        <div className="modal-ov" onClick={()=>setViewRec(null)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <ReceiptCard r={viewRec} editable={false} now={new Date()} billNo={viewRec.bill}/>
            <button className="modal-close" onClick={()=>setViewRec(null)}>✕ Close Receipt</button>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {saleDone && (
        <div className="sale-toast">
          <Ic n="check" s={17} c="#fff"/> Sale saved! Receipt added to Transaction History.
        </div>
      )}
    </div>
  );
}
