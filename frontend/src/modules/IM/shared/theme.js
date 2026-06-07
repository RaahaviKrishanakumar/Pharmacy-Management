// ═══════════════════════════════════════════════════════
//  MEDIPREDICT PRO — SHARED DESIGN SYSTEM
//  Single source of truth for tokens, Logo, Icon, CSS
// ═══════════════════════════════════════════════════════

export const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Sora',sans-serif;background:#f4f7fb;color:#0a2a5e;overflow-x:hidden}
input,button,select,textarea{font-family:'Sora',sans-serif}
input::placeholder,textarea::placeholder{color:#b0bec5}
html{scroll-behavior:smooth}

:root{
  --navy:#0a2a5e; --navy-l:#0d3570; --navy-d:#071d42;
  --cyan:#00bcd4; --cyan-d:#0097a7; --cyan-pale:rgba(0,188,212,0.10);
  --white:#fff; --light:#f4f7fb; --grey:#e2e9f3; --grey-d:#cdd8ea;
  --muted:#5b7a9e; --soft:#8faabb;
  --danger:#e53935; --danger-pale:rgba(229,57,53,0.10);
  --ok:#43a047; --ok-pale:rgba(67,160,71,0.10);
  --warn:#f59e0b; --warn-pale:rgba(245,158,11,0.10);
  --info:#3b82f6; --info-pale:rgba(59,130,246,0.10);
  --sh:0 4px 24px rgba(10,42,94,0.09);
  --sh2:0 12px 40px rgba(10,42,94,0.16);
  --sh3:0 2px 8px rgba(10,42,94,0.06);
}

@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}

.fade-up{animation:fadeUp .4s ease both}
.fade-up-1{animation:fadeUp .4s .08s ease both}
.fade-up-2{animation:fadeUp .4s .16s ease both}
.fade-up-3{animation:fadeUp .4s .24s ease both}
.fade-up-4{animation:fadeUp .4s .32s ease both}
.slide-in{animation:slideIn .35s ease both}

/* ── LAYOUT ── */
.app{display:flex;min-height:100vh;background:var(--light)}
.main{margin-left:248px;flex:1;display:flex;flex-direction:column;min-height:100vh}

/* ── SIDEBAR ── */
.sidebar{
  width:248px;flex-shrink:0;
  background:var(--navy-d);
  display:flex;flex-direction:column;
  position:fixed;top:0;left:0;bottom:0;z-index:100;
}
.sb-logo{display:flex;align-items:center;gap:11px;padding:22px 22px 18px;border-bottom:1px solid rgba(255,255,255,.07)}
.sb-logo-txt{font-size:15px;font-weight:800;color:white}
.sb-logo-txt span{color:var(--cyan)}
.sb-nav{flex:1;padding:16px 0;overflow-y:auto}
.sb-section{font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.25);padding:0 22px;margin:16px 0 6px}
.sb-item{
  display:flex;align-items:center;gap:12px;
  padding:10px 22px;cursor:pointer;
  font-size:13px;font-weight:500;color:rgba(255,255,255,.55);
  transition:all .15s;position:relative;border:none;background:none;width:100%;text-align:left;
}
.sb-item:hover{color:rgba(255,255,255,.9);background:rgba(255,255,255,.05)}
.sb-item.active{color:white;background:rgba(0,188,212,.12)}
.sb-item.active::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--cyan);border-radius:0 2px 2px 0}
.sb-item-ico{width:18px;flex-shrink:0}
.sb-badge{min-width:18px;height:18px;border-radius:100px;font-size:10px;font-weight:700;padding:0 5px;background:rgba(229,57,53,.25);color:#ef9a9a;display:inline-flex;align-items:center;justify-content:center;margin-left:auto}
.sb-bottom{padding:14px 16px;border-top:1px solid rgba(255,255,255,.07)}
.sb-user{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;cursor:pointer;transition:background .15s}
.sb-user:hover{background:rgba(255,255,255,.06)}
.sb-avatar{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--cyan-d),var(--navy-l));display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:white;flex-shrink:0}
.sb-user-name{font-size:13px;font-weight:700;color:white;line-height:1.2}
.sb-user-role{font-size:10px;color:rgba(255,255,255,.4);font-weight:500}
.sb-logout{display:flex;align-items:center;gap:8px;background:none;border:none;cursor:pointer;color:rgba(255,255,255,.3);font-size:12px;font-weight:500;padding:8px 10px;border-radius:8px;width:100%;transition:all .15s;margin-top:4px}
.sb-logout:hover{color:rgba(255,255,255,.7);background:rgba(255,255,255,.05)}

/* ── TOPBAR ── */
.topbar{
  height:62px;background:white;border-bottom:1px solid var(--grey);
  display:flex;align-items:center;justify-content:space-between;
  padding:0 32px;position:sticky;top:0;z-index:50;
  box-shadow:var(--sh3);
}
.topbar-left{display:flex;align-items:center;gap:16px}
.topbar-title{font-size:17px;font-weight:800;color:var(--navy);letter-spacing:-.02em}
.topbar-sub{font-size:12px;color:var(--muted)}
.topbar-right{display:flex;align-items:center;gap:10px}
.tb-btn{width:36px;height:36px;border-radius:9px;border:1px solid var(--grey);background:white;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .2s}
.tb-btn:hover{border-color:var(--cyan);color:var(--navy)}
.tb-notif{position:relative}
.tb-dot{position:absolute;top:6px;right:6px;width:7px;height:7px;border-radius:50%;background:var(--danger);border:2px solid white}
.tb-profile{display:flex;align-items:center;gap:9px;padding:5px 10px;border-radius:9px;border:1px solid var(--grey);background:white;cursor:pointer;transition:all .2s}
.tb-profile:hover{border-color:var(--cyan-d)}
.tb-av{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,var(--cyan-d),var(--navy-l));display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:white}
.tb-name{font-size:12px;font-weight:700;color:var(--navy)}
.role-badge{font-size:9px;font-weight:700;letter-spacing:.7px;padding:2px 7px;border-radius:100px;text-transform:uppercase}
.badge-admin{background:rgba(10,42,94,.08);color:var(--navy)}
.badge-staff{background:var(--cyan-pale);color:var(--cyan-d)}

.page-body{padding:26px 30px;flex:1}

/* ── COMMON COMPONENTS ── */
.card{background:white;border:1px solid var(--grey);border-radius:16px;padding:22px;box-shadow:var(--sh)}
.card-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
.card-title{font-size:14px;font-weight:700;color:var(--navy)}
.card-sub{font-size:11px;color:var(--muted);margin-top:2px}

/* ── BUTTONS ── */
.btn-primary{display:inline-flex;align-items:center;gap:7px;padding:9px 18px;background:var(--navy);color:white;border:none;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s}
.btn-primary:hover{background:var(--navy-l);transform:translateY(-1px);box-shadow:0 4px 16px rgba(10,42,94,.25)}
.btn-secondary{display:inline-flex;align-items:center;gap:7px;padding:9px 18px;background:white;color:var(--navy);border:1.5px solid var(--grey);border-radius:9px;font-size:13px;font-weight:600;cursor:pointer;transition:all .2s}
.btn-secondary:hover{border-color:var(--cyan);color:var(--cyan-d)}
.btn-danger{background:var(--danger-pale);color:var(--danger);border:1px solid rgba(229,57,53,.25);display:inline-flex;align-items:center;gap:7px;padding:9px 18px;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s}
.btn-danger:hover{background:var(--danger);color:white}

/* ── TABLES ── */
.table-wrap{border:1px solid var(--grey);border-radius:14px;overflow:hidden;box-shadow:var(--sh3)}
table{width:100%;border-collapse:collapse}
th{text-align:left;font-size:10px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--muted);padding:14px 18px;background:var(--light);border-bottom:1px solid var(--grey)}
td{padding:13px 18px;font-size:13px;border-bottom:1px solid var(--grey);color:var(--navy)}
tr:last-child td{border-bottom:none}
tbody tr:hover td{background:rgba(0,188,212,.02)}

/* ── TAGS / CHIPS ── */
.chip{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:100px;font-size:11px;font-weight:700}
.chip-ok{background:var(--ok-pale);color:var(--ok);border:1px solid rgba(67,160,71,.2)}
.chip-warn{background:var(--warn-pale);color:#92400e;border:1px solid rgba(245,158,11,.2)}
.chip-danger{background:var(--danger-pale);color:var(--danger);border:1px solid rgba(229,57,53,.2)}
.chip-info{background:var(--info-pale);color:#1e40af;border:1px solid rgba(59,130,246,.2)}
.chip-navy{background:rgba(10,42,94,.08);color:var(--navy);border:1px solid rgba(10,42,94,.15)}
.chip-cyan{background:var(--cyan-pale);color:var(--cyan-d);border:1px solid rgba(0,188,212,.25)}

/* ── SEARCH / FILTER BAR ── */
.controls-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}
.search-box{position:relative;flex:1;min-width:200px}
.search-ico{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.search-inp{width:100%;background:white;border:1.5px solid var(--grey);border-radius:10px;padding:9px 12px 9px 36px;font-size:13px;color:var(--navy);outline:none;transition:all .2s}
.search-inp:focus{border-color:var(--navy);box-shadow:0 0 0 3px rgba(10,42,94,.06)}
.filter-select{background:white;border:1.5px solid var(--grey);border-radius:10px;padding:9px 14px;font-size:13px;color:var(--navy);outline:none;cursor:pointer;transition:all .2s;font-weight:600}
.filter-select:focus{border-color:var(--navy)}

/* ── MODAL ── */
.modal-overlay{position:fixed;inset:0;background:rgba(7,29,66,.5);backdrop-filter:blur(4px);z-index:999;display:flex;align-items:center;justify-content:center;padding:20px}
.modal{background:white;border-radius:18px;width:100%;max-width:480px;box-shadow:var(--sh2);animation:fadeUp .25s ease}
.modal-hdr{display:flex;align-items:center;justify-content:space-between;padding:22px 26px 0}
.modal-ttl{font-size:16px;font-weight:800;color:var(--navy)}
.modal-close{background:none;border:none;cursor:pointer;color:var(--soft);width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:7px;transition:all .15s}
.modal-close:hover{background:var(--light);color:var(--navy)}
.modal-body{padding:18px 26px}
.modal-foot{display:flex;gap:10px;justify-content:flex-end;padding:0 26px 22px}
.btn-cancel{background:white;border:1.5px solid var(--grey);color:var(--muted);padding:9px 18px;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer;transition:all .15s}
.btn-cancel:hover{border-color:var(--grey-d);color:var(--navy)}
.btn-confirm{background:var(--navy);color:white;border:none;padding:9px 20px;border-radius:9px;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s}
.btn-confirm:hover{background:var(--navy-l)}
.btn-confirm.danger{background:var(--danger)}
.btn-confirm.danger:hover{background:#c62828}

/* ── TOAST ── */
.toast{
  position:fixed;bottom:24px;right:24px;z-index:9999;
  background:white;border:1px solid var(--grey);border-radius:14px;
  padding:14px 18px;display:flex;align-items:center;gap:13px;
  box-shadow:var(--sh2);animation:slideIn .3s ease;
  min-width:280px;
}
.toast-ico{width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.toast-ico.ok{background:var(--ok-pale)}
.toast-ico.err{background:var(--danger-pale)}
.toast-ico.warn{background:var(--warn-pale)}
.toast-msg{font-size:13px;font-weight:700;color:var(--navy)}
.toast-sub{font-size:11px;color:var(--muted);margin-top:2px}

/* ── STAT CARDS ── */
.stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px}
.stat-card{background:white;border:1.5px solid var(--grey);border-radius:15px;padding:18px 20px;position:relative;overflow:hidden;transition:box-shadow .2s}
.stat-card:hover{box-shadow:0 6px 20px rgba(10,42,94,.1)}
.stat-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px}
.stat-card.c-ok::before{background:linear-gradient(90deg,#43a047,#66bb6a)}
.stat-card.c-warn::before{background:linear-gradient(90deg,#f59e0b,#fbbf24)}
.stat-card.c-danger::before{background:linear-gradient(90deg,#e53935,#ef5350)}
.stat-card.c-navy::before{background:linear-gradient(90deg,#0a2a5e,#1565c0)}
.stat-card.c-cyan::before{background:linear-gradient(90deg,#00bcd4,#00e5ff)}
.stat-ico{width:38px;height:38px;border-radius:10px;display:flex;align-items:center;justify-content:center;margin-bottom:12px}
.stat-val{font-size:24px;font-weight:900;letter-spacing:-.04em;color:var(--navy)}
.stat-lbl{font-size:10px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--soft);margin-top:2px}

/* ── INPUT FIELDS ── */
.field{margin-bottom:16px}
.field-label{font-size:10px;font-weight:700;color:var(--soft);letter-spacing:1.2px;text-transform:uppercase;display:block;margin-bottom:7px}
.input-wrap{position:relative}
.input-ico{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.inp{width:100%;background:var(--light);border:1.5px solid var(--grey);border-radius:10px;padding:11px 13px 11px 40px;color:var(--navy);font-size:13px;outline:none;transition:all .2s}
.inp:focus{border-color:var(--navy);background:white;box-shadow:0 0 0 3px rgba(10,42,94,.06)}
.inp-no-icon{padding-left:13px}

/* ── PAGINATION ── */
.pagination{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-top:1px solid var(--grey)}
.pg-info{font-size:12px;color:var(--muted);font-weight:500}
.pg-btns{display:flex;gap:6px}
.pg-btn{width:30px;height:30px;border-radius:7px;border:1.5px solid var(--grey);background:white;font-size:12px;font-weight:700;color:var(--muted);cursor:pointer;transition:all .15s;display:flex;align-items:center;justify-content:center}
.pg-btn.active{background:var(--navy);border-color:var(--navy);color:white}
.pg-btn:hover:not(.active){border-color:var(--grey-d);color:var(--navy)}

/* ── TABS ── */
.tab-nav{display:flex;align-items:stretch;background:white;border-bottom:2px solid var(--grey);padding:0 2px;flex-shrink:0;position:sticky;top:62px;z-index:30}
.tab-btn{display:flex;align-items:center;gap:8px;padding:0 20px;height:48px;font-size:13px;font-weight:700;color:var(--muted);background:none;border:none;cursor:pointer;position:relative;transition:color .15s;white-space:nowrap}
.tab-btn:hover{color:var(--navy)}
.tab-btn.on{color:var(--navy)}
.tab-btn.on::after{content:'';position:absolute;bottom:-2px;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--navy),var(--cyan));border-radius:2px 2px 0 0}
.tab-count{min-width:17px;height:17px;border-radius:100px;font-size:10px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;padding:0 5px;background:rgba(10,42,94,.1);color:var(--navy)}
.tab-btn.on .tab-count{background:var(--navy);color:white}
.tab-count.alert{background:var(--danger-pale);color:var(--danger)}
.tab-btn.on .tab-count.alert{background:var(--danger);color:white}

/* ── EMPTY STATE ── */
.empty-state{text-align:center;padding:60px 20px}
.empty-icon{font-size:40px;margin-bottom:14px}
.empty-text{font-size:15px;font-weight:700;color:var(--navy);margin-bottom:6px}
.empty-sub{font-size:13px;color:var(--muted)}
`;
