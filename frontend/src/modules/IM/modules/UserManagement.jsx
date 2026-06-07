import { useState } from "react";

/* ── SVG Logo ── */
const Logo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="um-gn" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0a2a5e" /><stop offset="100%" stopColor="#0d3b7a" />
      </linearGradient>
      <linearGradient id="um-gs" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#c0cfe8" /><stop offset="50%" stopColor="#e8eef8" /><stop offset="100%" stopColor="#8899bb" />
      </linearGradient>
      <filter id="um-f"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <polygon points="50,4 93,27 93,73 50,96 7,73 7,27" fill="url(#um-gs)"/>
    <polygon points="50,10 87,30 87,70 50,90 13,70 13,30" fill="url(#um-gn)"/>
    <g stroke="#00d4ff" strokeWidth="1.8" fill="none" opacity="0.85">
      <line x1="50" y1="14" x2="50" y2="26"/><line x1="38" y1="18" x2="38" y2="26"/><line x1="62" y1="18" x2="62" y2="26"/>
      <circle cx="38" cy="26" r="2.5" fill="#00d4ff" stroke="none"/><circle cx="62" cy="26" r="2.5" fill="#00d4ff" stroke="none"/>
    </g>
    <g stroke="#00d4ff" strokeWidth="1.8" fill="none" opacity="0.85">
      <line x1="50" y1="74" x2="50" y2="86"/><line x1="40" y1="74" x2="40" y2="82"/><line x1="60" y1="74" x2="60" y2="82"/>
      <circle cx="40" cy="82" r="2.5" fill="#00d4ff" stroke="none"/><circle cx="60" cy="82" r="2.5" fill="#00d4ff" stroke="none"/>
    </g>
    <text x="50" y="66" textAnchor="middle" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="38" fill="white" opacity="0.95">M</text>
    <g transform="translate(50,52) rotate(-35)" filter="url(#um-f)">
      <rect x="-14" y="-7" width="14" height="14" fill="#00d4ff" opacity="0.9"/>
      <ellipse cx="-14" cy="0" rx="7" ry="7" fill="#00bcd4"/>
      <rect x="0" y="-7" width="14" height="14" fill="white" opacity="0.85"/>
      <ellipse cx="14" cy="0" rx="7" ry="7" fill="#e8eef8"/>
      <line x1="0" y1="-7" x2="0" y2="7" stroke="#c0cfe8" strokeWidth="1.2"/>
    </g>
  </svg>
);

/* ── Icons ── */
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    eyeOff: <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>,
    mail: <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
    lock: <><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></>,
    user: <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
    edit: <><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    logout: <><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    key: <><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></>,
    bell: <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
    users: <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>,
    sliders: <><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></>,
    chevronDown: <polyline points="6 9 12 15 18 9"/>,
    filter: <><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
};

/* ── CSS ── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Sora',sans-serif;background:#f4f7fb;color:#0a2a5e;overflow-x:hidden}
input,button,select,textarea{font-family:'Sora',sans-serif}
input::placeholder,textarea::placeholder{color:#b0bec5}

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

/* ── ANIMATIONS ── */
@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(0,188,212,0.4)}70%{box-shadow:0 0 0 8px rgba(0,188,212,0)}}

.fade-up{animation:fadeUp .4s ease both}
.fade-up-1{animation:fadeUp .4s .08s ease both}
.fade-up-2{animation:fadeUp .4s .16s ease both}
.fade-up-3{animation:fadeUp .4s .24s ease both}
.fade-up-4{animation:fadeUp .4s .32s ease both}
.slide-in{animation:slideIn .35s ease both}

/* ══════════════════════════════
   LOGIN PAGE
══════════════════════════════ */
.login-wrap{
  min-height:100vh;
  display:grid;grid-template-columns:1fr 1fr;
}

/* Left panel */
.login-panel{
  background:linear-gradient(160deg, var(--navy-d) 0%, var(--navy) 50%, #0d3880 100%);
  display:flex;flex-direction:column;justify-content:center;align-items:flex-start;
  padding:60px 64px;position:relative;overflow:hidden;
}
.login-panel::before{
  content:'';position:absolute;inset:0;
  background-image:linear-gradient(rgba(255,255,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.03) 1px,transparent 1px);
  background-size:40px 40px;
}
.login-panel::after{
  content:'';position:absolute;top:-200px;right:-200px;
  width:600px;height:600px;border-radius:50%;
  background:radial-gradient(circle,rgba(0,188,212,0.12) 0%,transparent 60%);pointer-events:none;
}
.lp-logo-row{display:flex;align-items:center;gap:12px;margin-bottom:56px;position:relative;z-index:1}
.lp-logo-name{font-size:20px;font-weight:800;color:white}
.lp-logo-name span{color:var(--cyan)}
.lp-headline{font-size:clamp(2rem,3.5vw,2.8rem);font-weight:900;line-height:1.1;letter-spacing:-.04em;color:white;margin-bottom:20px;position:relative;z-index:1}
.lp-headline em{color:var(--cyan);font-style:normal;display:block}
.lp-sub{font-size:15px;color:rgba(255,255,255,0.55);line-height:1.75;max-width:340px;margin-bottom:48px;position:relative;z-index:1}
.lp-features{display:flex;flex-direction:column;gap:16px;position:relative;z-index:1}
.lp-feat{display:flex;align-items:center;gap:14px}
.lp-feat-ico{width:36px;height:36px;border-radius:10px;background:rgba(0,188,212,0.15);border:1px solid rgba(0,188,212,0.25);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.lp-feat-txt{font-size:14px;color:rgba(255,255,255,0.7);font-weight:500}
.lp-bottom{position:absolute;bottom:36px;left:64px;font-size:12px;color:rgba(255,255,255,0.3)}

/* Right panel */
.login-form-panel{
  background:white;
  display:flex;flex-direction:column;justify-content:center;align-items:center;
  padding:60px 64px;
}
.lf-inner{width:100%;max-width:400px}
.lf-title{font-size:26px;font-weight:900;color:var(--navy);letter-spacing:-.03em;margin-bottom:6px}
.lf-sub{font-size:14px;color:var(--muted);margin-bottom:36px}

/* Role toggle */
.role-toggle{display:grid;grid-template-columns:1fr 1fr;background:var(--light);border-radius:12px;padding:4px;border:1px solid var(--grey);margin-bottom:28px}
.rtbtn{background:transparent;border:1px solid transparent;color:var(--soft);border-radius:9px;padding:10px 0;cursor:pointer;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;transition:all .2s;display:flex;align-items:center;justify-content:center;gap:7px}
.rtbtn.on{background:white;border-color:rgba(10,42,94,.12);color:var(--navy);box-shadow:0 2px 8px rgba(10,42,94,.1)}

/* Fields */
.field{margin-bottom:18px}
.field-label{font-size:10px;font-weight:700;color:var(--soft);letter-spacing:1.5px;text-transform:uppercase;display:block;margin-bottom:8px}
.input-wrap{position:relative}
.input-ico{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.inp{
  width:100%;background:var(--light);border:1.5px solid var(--grey);
  border-radius:11px;padding:12px 14px 12px 42px;
  color:var(--navy);font-size:14px;outline:none;transition:all .2s;
}
.inp:focus{border-color:var(--navy);background:white;box-shadow:0 0 0 3px rgba(10,42,94,.06)}
.inp-right{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--soft);padding:2px;transition:color .2s}
.inp-right:hover{color:var(--navy)}

/* Validation */
.field-err{font-size:11px;color:var(--danger);margin-top:6px;display:flex;align-items:center;gap:5px}
.inp.err{border-color:var(--danger);background:#fff5f5}
.inp.ok{border-color:var(--ok)}

/* Password strength */
.pw-strength{margin-top:8px}
.pw-bars{display:flex;gap:4px;margin-bottom:4px}
.pw-bar{height:3px;flex:1;border-radius:2px;background:var(--grey);transition:background .3s}
.pw-bar.s1{background:var(--danger)}
.pw-bar.s2{background:var(--warn)}
.pw-bar.s3{background:var(--cyan)}
.pw-bar.s4{background:var(--ok)}
.pw-label{font-size:10px;color:var(--muted);font-weight:600}

/* Submit */
.btn-submit{
  width:100%;padding:13px;
  background:linear-gradient(135deg,var(--navy),var(--navy-l));
  border:none;border-radius:11px;color:white;
  font-size:14px;font-weight:700;cursor:pointer;
  box-shadow:0 4px 20px rgba(10,42,94,.3);
  transition:all .25s;display:flex;align-items:center;justify-content:center;gap:8px;
  margin-top:6px;
}
.btn-submit:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(10,42,94,.4)}
.btn-submit:disabled{background:var(--grey);color:var(--soft);box-shadow:none;cursor:not-allowed;transform:none}
.spinner{width:15px;height:15px;border:2px solid rgba(255,255,255,.4);border-top-color:white;border-radius:50%;animation:spin .7s linear infinite;display:inline-block}

.divider{display:flex;align-items:center;gap:12px;margin:20px 0}
.div-line{flex:1;height:1px;background:var(--grey)}
.div-txt{font-size:11px;color:var(--soft);font-weight:700;letter-spacing:1px}
.login-note{text-align:center;font-size:12px;color:var(--soft)}
.login-note span{color:var(--navy);font-weight:700;cursor:pointer}
.forgot{display:flex;justify-content:flex-end;margin-top:-8px;margin-bottom:18px}
.forgot a{font-size:12px;color:var(--cyan-d);font-weight:600;cursor:pointer;text-decoration:none}
.forgot a:hover{color:var(--navy)}

/* ══════════════════════════════
   DASHBOARD LAYOUT
══════════════════════════════ */
.app{display:flex;min-height:100vh;background:var(--light)}

/* Sidebar */
.sidebar{
  width:248px;flex-shrink:0;
  background:var(--navy-d);
  display:flex;flex-direction:column;
  position:fixed;top:0;left:0;bottom:0;z-index:100;
  transition:width .2s;
}
.sb-logo{display:flex;align-items:center;gap:11px;padding:24px 22px;border-bottom:1px solid rgba(255,255,255,.07)}
.sb-logo-txt{font-size:16px;font-weight:800;color:white}
.sb-logo-txt span{color:var(--cyan)}
.sb-nav{flex:1;padding:20px 0;overflow-y:auto}
.sb-section{font-size:9px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:rgba(255,255,255,.25);padding:0 22px;margin:16px 0 8px}
.sb-item{
  display:flex;align-items:center;gap:12px;
  padding:11px 22px;cursor:pointer;
  font-size:13px;font-weight:500;color:rgba(255,255,255,.55);
  transition:all .15s;position:relative;border:none;background:none;width:100%;text-align:left;
}
.sb-item:hover{color:rgba(255,255,255,.9);background:rgba(255,255,255,.05)}
.sb-item.active{color:white;background:rgba(0,188,212,.12)}
.sb-item.active::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--cyan);border-radius:0 2px 2px 0}
.sb-item-ico{width:18px;flex-shrink:0}
.sb-bottom{padding:16px 22px;border-top:1px solid rgba(255,255,255,.07)}
.sb-user{display:flex;align-items:center;gap:11px;padding:10px 12px;border-radius:10px;cursor:pointer;transition:background .15s}
.sb-user:hover{background:rgba(255,255,255,.06)}
.sb-avatar{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--cyan-d),var(--navy-l));display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:white;flex-shrink:0}
.sb-user-name{font-size:13px;font-weight:700;color:white;line-height:1.2}
.sb-user-role{font-size:10px;color:rgba(255,255,255,.4);font-weight:500}

/* Main */
.main{margin-left:248px;flex:1;display:flex;flex-direction:column;min-height:100vh}

/* Topbar */
.topbar{
  height:64px;background:white;border-bottom:1px solid var(--grey);
  display:flex;align-items:center;justify-content:space-between;
  padding:0 32px;position:sticky;top:0;z-index:50;
  box-shadow:var(--sh3);
}
.topbar-left{display:flex;align-items:center;gap:16px}
.topbar-title{font-size:18px;font-weight:800;color:var(--navy);letter-spacing:-.02em}
.topbar-sub{font-size:13px;color:var(--muted)}
.topbar-right{display:flex;align-items:center;gap:12px}
.tb-btn{width:38px;height:38px;border-radius:10px;border:1px solid var(--grey);background:white;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .2s}
.tb-btn:hover{border-color:var(--cyan);color:var(--navy)}
.tb-notif{position:relative}
.tb-dot{position:absolute;top:7px;right:7px;width:7px;height:7px;border-radius:50%;background:var(--danger);border:2px solid white}
.tb-profile{display:flex;align-items:center;gap:10px;padding:6px 12px;border-radius:10px;border:1px solid var(--grey);background:white;cursor:pointer;transition:all .2s}
.tb-profile:hover{border-color:var(--cyan-d)}
.tb-av{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--cyan-d),var(--navy-l));display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:white}
.tb-name{font-size:13px;font-weight:700;color:var(--navy)}
.tb-role-badge{font-size:9px;font-weight:700;letter-spacing:.8px;padding:2px 7px;border-radius:100px;text-transform:uppercase}
.badge-admin{background:rgba(10,42,94,.1);color:var(--navy)}
.badge-staff{background:var(--cyan-pale);color:var(--cyan-d)}

.page-body{padding:28px 32px;flex:1}

/* ══════════════════════════════
   PROFILE PAGE
══════════════════════════════ */
.profile-grid{display:grid;grid-template-columns:340px 1fr;gap:24px;align-items:start}

/* Profile card */
.profile-card{
  background:white;border:1px solid var(--grey);border-radius:18px;overflow:hidden;
  box-shadow:var(--sh);
}
.profile-banner{height:80px;background:linear-gradient(135deg,var(--navy-d),var(--navy-l));position:relative}
.profile-banner::after{content:'';position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:20px 20px}
.profile-av-wrap{padding:0 28px;margin-top:-28px;position:relative;z-index:1}
.profile-av{width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,var(--cyan-d),var(--navy));display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:800;color:white;border:3px solid white;box-shadow:0 4px 12px rgba(10,42,94,.2)}
.profile-body{padding:16px 28px 28px}
.profile-name{font-size:19px;font-weight:900;color:var(--navy);letter-spacing:-.02em;margin-bottom:3px}
.profile-email{font-size:13px;color:var(--muted);margin-bottom:14px}
.profile-role-row{display:flex;align-items:center;gap:8px;margin-bottom:20px}
.role-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:100px;font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase}
.role-admin{background:rgba(10,42,94,.08);color:var(--navy);border:1px solid rgba(10,42,94,.15)}
.role-staff{background:var(--cyan-pale);color:var(--cyan-d);border:1px solid rgba(0,188,212,.25)}
.status-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:100px;font-size:11px;font-weight:700;background:var(--ok-pale);color:var(--ok);border:1px solid rgba(67,160,71,.2)}
.status-dot{width:5px;height:5px;border-radius:50%;background:currentColor}
.profile-divider{height:1px;background:var(--grey);margin:20px 0}
.profile-stat-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px}
.pstat{background:var(--light);border-radius:12px;padding:14px}
.pstat-val{font-size:20px;font-weight:900;color:var(--navy);letter-spacing:-.03em}
.pstat-lbl{font-size:10px;color:var(--soft);font-weight:600;letter-spacing:.5px;text-transform:uppercase;margin-top:2px}
.profile-since{font-size:12px;color:var(--soft);text-align:center}
.profile-since span{color:var(--navy);font-weight:700}

/* Info cards */
.info-stack{display:flex;flex-direction:column;gap:20px}
.info-card{background:white;border:1px solid var(--grey);border-radius:18px;padding:24px;box-shadow:var(--sh)}
.info-card-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
.info-card-ttl{font-size:15px;font-weight:800;color:var(--navy);letter-spacing:-.01em}
.btn-edit{display:flex;align-items:center;gap:6px;padding:7px 14px;border-radius:8px;border:1px solid var(--grey);background:white;color:var(--muted);font-size:12px;font-weight:600;cursor:pointer;transition:all .2s}
.btn-edit:hover{border-color:var(--cyan);color:var(--navy)}
.info-row{display:flex;align-items:center;justify-content:space-between;padding:12px 0;border-bottom:1px solid var(--grey)}
.info-row:last-child{border-bottom:none}
.info-key{font-size:12px;color:var(--soft);font-weight:600;text-transform:uppercase;letter-spacing:.5px}
.info-val{font-size:13px;color:var(--navy);font-weight:600;text-align:right}

/* Permissions */
.perm-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.perm-item{display:flex;align-items:center;gap:10px;padding:12px;border-radius:10px;background:var(--light);border:1px solid var(--grey)}
.perm-ico{width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.perm-ico.on{background:var(--ok-pale)}
.perm-ico.off{background:var(--danger-pale)}
.perm-name{font-size:12px;font-weight:600;color:var(--navy)}
.perm-state{font-size:10px;font-weight:700;margin-top:1px}
.perm-state.on{color:var(--ok)}
.perm-state.off{color:var(--danger)}

/* Activity */
.activity-list{display:flex;flex-direction:column;gap:0}
.act-item{display:flex;align-items:flex-start;gap:14px;padding:14px 0;border-bottom:1px solid var(--grey)}
.act-item:last-child{border-bottom:none;padding-bottom:0}
.act-dot-wrap{display:flex;flex-direction:column;align-items:center;gap:0}
.act-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0;margin-top:4px}
.act-line{width:1px;flex:1;background:var(--grey);margin-top:4px;min-height:20px}
.act-item:last-child .act-line{display:none}
.act-txt{font-size:13px;color:var(--navy);font-weight:500;line-height:1.5}
.act-time{font-size:11px;color:var(--soft);margin-top:2px}

/* ══════════════════════════════
   USER MANAGEMENT TABLE
══════════════════════════════ */
.um-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:gap}
.um-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:24px}
.um-stat{background:white;border:1px solid var(--grey);border-radius:14px;padding:18px 20px;box-shadow:var(--sh3);display:flex;align-items:center;gap:14px}
.um-stat-ico{width:40px;height:40px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.um-stat-val{font-size:22px;font-weight:900;color:var(--navy);letter-spacing:-.03em;line-height:1}
.um-stat-lbl{font-size:11px;color:var(--soft);font-weight:600;text-transform:uppercase;letter-spacing:.5px;margin-top:2px}

/* Search + filters */
.um-controls{display:flex;align-items:center;gap:10px;flex:1}
.search-box{position:relative;flex:1;max-width:340px}
.search-ico{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--soft);pointer-events:none}
.search-inp{width:100%;padding:10px 14px 10px 38px;border:1.5px solid var(--grey);border-radius:10px;background:white;font-size:13px;color:var(--navy);outline:none;transition:all .2s}
.search-inp:focus{border-color:var(--navy);box-shadow:0 0 0 3px rgba(10,42,94,.05)}
.filter-btn{display:flex;align-items:center;gap:7px;padding:9px 14px;border:1.5px solid var(--grey);border-radius:10px;background:white;color:var(--muted);font-size:13px;font-weight:600;cursor:pointer;transition:all .2s;white-space:nowrap}
.filter-btn:hover{border-color:var(--cyan);color:var(--navy)}
.filter-btn.active{border-color:var(--navy);color:var(--navy);background:rgba(10,42,94,.04)}
.filter-select{padding:9px 14px;border:1.5px solid var(--grey);border-radius:10px;background:white;color:var(--navy);font-size:13px;font-weight:500;outline:none;cursor:pointer;transition:border .2s}
.filter-select:focus{border-color:var(--navy)}

.btn-add{display:flex;align-items:center;gap:8px;padding:10px 18px;border-radius:10px;border:none;background:var(--navy);color:white;font-size:13px;font-weight:700;cursor:pointer;transition:all .2s;white-space:nowrap}
.btn-add:hover{background:var(--navy-l);transform:translateY(-1px);box-shadow:0 4px 16px rgba(10,42,94,.25)}

/* Table */
.table-card{background:white;border:1px solid var(--grey);border-radius:18px;overflow:hidden;box-shadow:var(--sh)}
.tbl-hdr{display:flex;align-items:center;justify-content:space-between;padding:18px 24px;border-bottom:1px solid var(--grey)}
.tbl-ttl{font-size:15px;font-weight:800;color:var(--navy)}
.tbl-count{font-size:12px;color:var(--soft);font-weight:600}
table{width:100%;border-collapse:collapse}
thead tr{border-bottom:1px solid var(--grey)}
th{
  text-align:left;font-size:10px;font-weight:700;
  letter-spacing:.8px;text-transform:uppercase;color:var(--soft);
  padding:12px 20px;background:var(--light);
  white-space:nowrap;
}
th:first-child{padding-left:24px}
th:last-child{padding-right:24px;text-align:right}
td{padding:14px 20px;border-bottom:1px solid var(--grey);font-size:13px;vertical-align:middle}
td:first-child{padding-left:24px}
td:last-child{padding-right:24px;text-align:right}
tbody tr{transition:background .15s}
tbody tr:hover{background:#f8fafc}
tbody tr:last-child td{border-bottom:none}

/* Table cells */
.user-cell{display:flex;align-items:center;gap:12px}
.tbl-av{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:white;flex-shrink:0}
.tbl-name{font-weight:700;color:var(--navy);font-size:13px}
.tbl-email{font-size:11px;color:var(--muted);margin-top:1px}
.tbl-role{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:100px;font-size:10px;font-weight:700;letter-spacing:.5px;text-transform:uppercase}
.tr-admin{background:rgba(10,42,94,.07);color:var(--navy)}
.tr-staff{background:var(--cyan-pale);color:var(--cyan-d)}
.tbl-status{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:100px;font-size:10px;font-weight:700;letter-spacing:.5px}
.ts-active{background:var(--ok-pale);color:var(--ok)}
.ts-inactive{background:var(--danger-pale);color:var(--danger)}
.ts-pending{background:var(--warn-pale);color:var(--warn)}
.tbl-last{font-size:12px;color:var(--muted)}
.tbl-joined{font-size:12px;color:var(--muted)}

/* Action buttons */
.act-btns{display:flex;align-items:center;gap:6px;justify-content:flex-end}
.act-btn{width:30px;height:30px;border-radius:8px;border:1px solid var(--grey);background:white;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .2s}
.act-btn:hover.edit-btn{border-color:var(--cyan);color:var(--cyan-d);background:var(--cyan-pale)}
.act-btn:hover.del-btn{border-color:var(--danger);color:var(--danger);background:var(--danger-pale)}
.act-btn:hover.tog-btn{border-color:var(--ok);color:var(--ok);background:var(--ok-pale)}
.act-btn:hover.key-btn{border-color:var(--warn);color:var(--warn);background:var(--warn-pale)}

/* Pagination */
.pagination{display:flex;align-items:center;justify-content:space-between;padding:14px 24px;border-top:1px solid var(--grey)}
.pg-info{font-size:12px;color:var(--muted)}
.pg-btns{display:flex;gap:6px}
.pg-btn{width:32px;height:32px;border-radius:8px;border:1px solid var(--grey);background:white;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:13px;font-weight:600;color:var(--muted);transition:all .2s}
.pg-btn:hover{border-color:var(--navy);color:var(--navy)}
.pg-btn.active{background:var(--navy);border-color:var(--navy);color:white}

/* ══════════════════════════════
   MODAL
══════════════════════════════ */
.modal-overlay{position:fixed;inset:0;background:rgba(10,27,60,.5);backdrop-filter:blur(4px);z-index:500;display:flex;align-items:center;justify-content:center;padding:20px}
.modal{background:white;border-radius:20px;width:100%;max-width:480px;box-shadow:0 24px 80px rgba(10,42,94,.25);animation:fadeUp .25s ease}
.modal-hdr{display:flex;align-items:center;justify-content:space-between;padding:24px 28px;border-bottom:1px solid var(--grey)}
.modal-ttl{font-size:18px;font-weight:900;color:var(--navy);letter-spacing:-.02em}
.modal-close{width:32px;height:32px;border-radius:8px;border:1px solid var(--grey);background:white;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--muted);transition:all .2s}
.modal-close:hover{border-color:var(--danger);color:var(--danger)}
.modal-body{padding:24px 28px}
.modal-foot{display:flex;gap:10px;padding:20px 28px;border-top:1px solid var(--grey)}
.btn-cancel{flex:1;padding:11px;border-radius:10px;border:1.5px solid var(--grey);background:white;color:var(--navy);font-size:14px;font-weight:600;cursor:pointer;transition:all .2s}
.btn-cancel:hover{border-color:var(--navy)}
.btn-confirm{flex:1;padding:11px;border-radius:10px;border:none;background:var(--navy);color:white;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 4px 14px rgba(10,42,94,.3);transition:all .2s}
.btn-confirm:hover{background:var(--navy-l);transform:translateY(-1px)}
.btn-danger{background:var(--danger);box-shadow:0 4px 14px rgba(229,57,53,.3)}
.btn-danger:hover{background:#c62828}

/* Notification toast */
.toast{position:fixed;bottom:28px;right:28px;z-index:999;display:flex;align-items:center;gap:12px;background:white;border:1px solid var(--grey);border-radius:14px;padding:14px 18px;box-shadow:0 8px 32px rgba(10,42,94,.15);animation:slideIn .3s ease;min-width:280px}
.toast-ico{width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.toast-ico.ok{background:var(--ok-pale)}
.toast-ico.err{background:var(--danger-pale)}
.toast-msg{font-size:13px;font-weight:600;color:var(--navy)}
.toast-sub{font-size:11px;color:var(--muted);margin-top:1px}

/* Empty state */
.empty{text-align:center;padding:48px;color:var(--soft)}
.empty-ico{font-size:40px;margin-bottom:12px;opacity:.4}
.empty-txt{font-size:14px;font-weight:600}
`;

/* ── DATA ── */
const USERS = [
  { id:1, name:"Dr. Arjuna Perera",   email:"arjuna@medipro.lk",  role:"admin", status:"active",   joined:"Jan 12, 2024", last:"2 mins ago",   initials:"AP", color:"#0a2a5e" },
  { id:2, name:"Nimali Silva",         email:"nimali@medipro.lk",  role:"staff", status:"active",   joined:"Mar 3, 2024",  last:"1 hour ago",   initials:"NS", color:"#00838f" },
  { id:3, name:"Kasun Fernando",       email:"kasun@medipro.lk",   role:"staff", status:"active",   joined:"Feb 18, 2024", last:"3 hours ago",  initials:"KF", color:"#1565c0" },
  { id:4, name:"Dilani Jayawardena",   email:"dilani@medipro.lk",  role:"staff", status:"inactive", joined:"Apr 5, 2024",  last:"2 days ago",   initials:"DJ", color:"#6a1b9a" },
  { id:5, name:"Ruwan Bandara",        email:"ruwan@medipro.lk",   role:"staff", status:"pending",  joined:"Jun 1, 2025",  last:"Never",        initials:"RB", color:"#558b2f" },
  { id:6, name:"Tharushi Rathnayake", email:"tharushi@medipro.lk", role:"staff", status:"active",   joined:"Jul 20, 2025", last:"Yesterday",    initials:"TR", color:"#c62828" },
  { id:7, name:"Malith Gunaratne",    email:"malith@medipro.lk",   role:"admin", status:"active",   joined:"Nov 5, 2023",  last:"5 mins ago",   initials:"MG", color:"#0a2a5e" },
];

const ADMIN_PERMISSIONS = [
  { name:"View Dashboard",      on:true },  { name:"Manage Users",       on:true },
  { name:"Edit Medicines",      on:true },  { name:"Generate Reports",   on:true },
  { name:"Manage Suppliers",    on:true },  { name:"AI Forecasts",       on:true },
  { name:"Billing & Sales",     on:true },  { name:"System Settings",    on:true },
];
const STAFF_PERMISSIONS = [
  { name:"View Dashboard",      on:true },  { name:"Manage Users",       on:false },
  { name:"Edit Medicines",      on:true },  { name:"Generate Reports",   on:true },
  { name:"Manage Suppliers",    on:false }, { name:"AI Forecasts",       on:true },
  { name:"Billing & Sales",     on:true },  { name:"System Settings",    on:false },
];

const ACTIVITY = [
  { txt:"Logged in successfully",             time:"2 mins ago",   color:"#00bcd4" },
  { txt:"Updated Panadol stock: +200 units",  time:"1 hour ago",   color:"#43a047" },
  { txt:"Generated monthly report",           time:"Yesterday",    color:"#3b82f6" },
  { txt:"Approved purchase order #PO-0041",   time:"2 days ago",   color:"#f59e0b" },
  { txt:"Added new medicine: Amoxicillin",    time:"3 days ago",   color:"#00bcd4" },
];

/* ── Sidebar nav items ── */
const NAV = [
  { ico:"activity",  label:"Dashboard",    section:"MAIN" },
  { ico:"users",     label:"User Mgmt",    active:true },
  { ico:"shield",    label:"Permissions" },
  { ico:"bell",      label:"Alerts",       badge:3 },
  { ico:"sliders",   label:"Reports",      section:"TOOLS" },
  { ico:"filter",    label:"AI Forecasts" },
];

/* ══════════════════════════════════════════════
   LOGIN COMPONENT
══════════════════════════════════════════════ */
function LoginPage({ onLogin }) {
  const [role, setRole]       = useState("admin");
  const [email, setEmail]     = useState("");
  const [pass, setPass]       = useState("");
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const pwStrength = (p) => {
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };
  const strength = pwStrength(pass);
  const strengthLabel = ["","Weak","Fair","Good","Strong"][strength];
  const strengthColor = ["","s1","s2","s3","s4"][strength];

  const validate = () => {
    const e = {};
    if (!email) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Enter a valid email address";
    if (!pass) e.pass = "Password is required";
    else if (pass.length < 6) e.pass = "Minimum 6 characters required";
    return e;
  };

  const submit = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin(role);
    }, 1400);
  };

  return (
    <div className="login-wrap">
      {/* LEFT PANEL */}
      <div className="login-panel">
        <div className="lp-logo-row fade-up">
          <Logo size={40} />
          <span className="lp-logo-name">MediPredict <span>Pro</span></span>
        </div>
        <div className="lp-headline fade-up-1">
          Secure Staff<br /><em>Access Portal</em>
        </div>
        <p className="lp-sub fade-up-2">
          Authorized personnel only. Your access level and permissions are determined by your assigned role.
        </p>
        <div className="lp-features fade-up-3">
          {[
            ["shield", "Role-based access control"],
            ["lock",   "256-bit password encryption"],
            ["activity","Full audit log of all actions"],
            ["bell",   "Real-time stock & expiry alerts"],
          ].map(([ico, txt]) => (
            <div className="lp-feat" key={txt}>
              <div className="lp-feat-ico"><Icon name={ico} size={16} color="#00bcd4" /></div>
              <span className="lp-feat-txt">{txt}</span>
            </div>
          ))}
        </div>
        <div className="lp-bottom">© 2026 MediPredict Pro · Authorized Access Only</div>
      </div>

      {/* RIGHT PANEL */}
      <div className="login-form-panel">
        <div className="lf-inner">
          <div className="lf-title fade-up">Sign In</div>
          <p className="lf-sub fade-up-1">Access your pharmacy management dashboard</p>

          {/* Role toggle */}
          <div className="role-toggle fade-up-1">
            {["admin","staff"].map(r => (
              <button key={r} className={`rtbtn${role===r?" on":""}`} onClick={() => setRole(r)}>
                <Icon name={r==="admin"?"shield":"user"} size={14} />
                {r==="admin" ? "Admin" : "Staff"}
              </button>
            ))}
          </div>

          {/* Email */}
          <div className="field fade-up-2">
            <label className="field-label">Email Address</label>
            <div className="input-wrap">
              <span className="input-ico"><Icon name="mail" size={15} /></span>
              <input
                className={`inp${errors.email?" err":""}`}
                type="email" placeholder="you@pharmacy.com"
                value={email} onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key==="Enter" && submit()}
              />
            </div>
            {errors.email && <div className="field-err"><Icon name="x" size={11} color="#e53935"/>{errors.email}</div>}
          </div>

          {/* Password */}
          <div className="field fade-up-2">
            <label className="field-label">Password</label>
            <div className="input-wrap">
              <span className="input-ico"><Icon name="lock" size={15} /></span>
              <input
                className={`inp${errors.pass?" err":""}`}
                type={showPass?"text":"password"} placeholder="••••••••"
                value={pass} onChange={e => setPass(e.target.value)}
                onKeyDown={e => e.key==="Enter" && submit()}
                style={{ paddingRight:44 }}
              />
              <button className="inp-right" onClick={() => setShowPass(v=>!v)}>
                <Icon name={showPass?"eyeOff":"eye"} size={15} />
              </button>
            </div>
            {pass && (
              <div className="pw-strength">
                <div className="pw-bars">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`pw-bar${strength>=i?" "+strengthColor:""}`} />
                  ))}
                </div>
                <span className="pw-label">Password strength: <strong>{strengthLabel}</strong></span>
              </div>
            )}
            {errors.pass && <div className="field-err"><Icon name="x" size={11} color="#e53935"/>{errors.pass}</div>}
          </div>

          <div className="forgot fade-up-2"><a>Forgot password?</a></div>

          <button className="btn-submit fade-up-3" onClick={submit} disabled={loading}>
            {loading ? <><span className="spinner"/>Authenticating...</> : `Sign in as ${role==="admin"?"Admin":"Staff"}`}
          </button>

          <div className="divider fade-up-3">
            <div className="div-line"/><span className="div-txt">SECURE ACCESS</span><div className="div-line"/>
          </div>
          <div className="login-note fade-up-4">
            🔒 256-bit encrypted · Need access? <span>Contact Admin</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   SIDEBAR
══════════════════════════════════════════════ */
function Sidebar({ user, onLogout }) {
  return (
    <div className="sidebar">
      <div className="sb-logo">
        <Logo size={32} />
        <span className="sb-logo-txt">Medi<span>Predict</span></span>
      </div>
      <div className="sb-nav">
        {NAV.map((item, i) => (
          <div key={i}>
            {item.section && <div className="sb-section">{item.section}</div>}
            <button className={`sb-item${item.active?" active":""}`}>
              <span className="sb-item-ico"><Icon name={item.ico} size={17} /></span>
              {item.label}
              {item.badge && (
                <span style={{marginLeft:"auto",background:"var(--danger)",color:"white",fontSize:9,fontWeight:700,padding:"2px 7px",borderRadius:100}}>
                  {item.badge}
                </span>
              )}
            </button>
          </div>
        ))}
      </div>
      <div className="sb-bottom">
        <div className="sb-user" onClick={onLogout}>
          <div className="sb-avatar">{user.initials}</div>
          <div>
            <div className="sb-user-name">{user.name.split(" ")[0]}</div>
            <div className="sb-user-role">{user.role === "admin" ? "Administrator" : "Staff Member"} · Logout</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   TOPBAR
══════════════════════════════════════════════ */
function Topbar({ title, sub, user }) {
  return (
    <div className="topbar">
      <div className="topbar-left">
        <div>
          <div className="topbar-title">{title}</div>
          <div className="topbar-sub">{sub}</div>
        </div>
      </div>
      <div className="topbar-right">
        <div className="tb-btn tb-notif">
          <Icon name="bell" size={16} />
          <div className="tb-dot" />
        </div>
        <div className="tb-profile">
          <div className="tb-av">{user.initials}</div>
          <div>
            <div className="tb-name">{user.name.split(" ").slice(0,2).join(" ")}</div>
            <span className={`tb-role-badge ${user.role==="admin"?"badge-admin":"badge-staff"}`}>
              {user.role}
            </span>
          </div>
          <Icon name="chevronDown" size={14} color="var(--muted)" />
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PROFILE PAGE
══════════════════════════════════════════════ */
function ProfilePage({ user }) {
  const perms = user.role==="admin" ? ADMIN_PERMISSIONS : STAFF_PERMISSIONS;
  return (
    <div className="page-body">
      <div className="profile-grid">
        {/* Left: Profile Card */}
        <div className="fade-up">
          <div className="profile-card">
            <div className="profile-banner" />
            <div className="profile-av-wrap">
              <div className="profile-av" style={{background:`linear-gradient(135deg,${user.color},#0d3b7a)`}}>
                {user.initials}
              </div>
            </div>
            <div className="profile-body">
              <div className="profile-name">{user.name}</div>
              <div className="profile-email">{user.email}</div>
              <div className="profile-role-row">
                <span className={`role-chip ${user.role==="admin"?"role-admin":"role-staff"}`}>
                  <Icon name="shield" size={10} />
                  {user.role==="admin" ? "Administrator" : "Staff Member"}
                </span>
                <span className="status-chip">
                  <span className="status-dot" />Active
                </span>
              </div>
              <div className="profile-divider" />
              <div className="profile-stat-grid">
                {[
                  { val:"247", lbl:"Actions Today" },
                  { val:"12",  lbl:"Reports" },
                  { val:"98%", lbl:"Uptime" },
                  { val:"4.1", lbl:"Months Active" },
                ].map(s => (
                  <div className="pstat" key={s.lbl}>
                    <div className="pstat-val">{s.val}</div>
                    <div className="pstat-lbl">{s.lbl}</div>
                  </div>
                ))}
              </div>
              <div className="profile-since">Member since <span>{user.joined}</span></div>
            </div>
          </div>
        </div>

        {/* Right: Info + Permissions + Activity */}
        <div className="info-stack">
          {/* Account Info */}
          <div className="info-card fade-up-1">
            <div className="info-card-hdr">
              <div className="info-card-ttl">Account Information</div>
              <button className="btn-edit"><Icon name="edit" size={13}/>Edit Profile</button>
            </div>
            {[
              ["Full Name",       user.name],
              ["Email Address",   user.email],
              ["Role",            user.role==="admin"?"Administrator":"Staff Member"],
              ["Department",      "Pharmacy Operations"],
              ["Phone",           "+94 77 123 4567"],
              ["Employee ID",     "EMP-" + String(user.id).padStart(4,"0")],
            ].map(([k,v]) => (
              <div className="info-row" key={k}>
                <span className="info-key">{k}</span>
                <span className="info-val">{v}</span>
              </div>
            ))}
          </div>

          {/* Permissions */}
          <div className="info-card fade-up-2">
            <div className="info-card-hdr">
              <div className="info-card-ttl">Module Permissions</div>
              {user.role==="admin" && (
                <span style={{fontSize:11,color:"var(--cyan-d)",fontWeight:700,padding:"4px 10px",borderRadius:100,background:"var(--cyan-pale)"}}>
                  Full Access
                </span>
              )}
            </div>
            <div className="perm-grid">
              {perms.map(p => (
                <div className="perm-item" key={p.name}>
                  <div className={`perm-ico ${p.on?"on":"off"}`}>
                    <Icon name={p.on?"check":"x"} size={14} color={p.on?"var(--ok)":"var(--danger)"} />
                  </div>
                  <div>
                    <div className="perm-name">{p.name}</div>
                    <div className={`perm-state ${p.on?"on":"off"}`}>{p.on?"Allowed":"Restricted"}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="info-card fade-up-3">
            <div className="info-card-hdr">
              <div className="info-card-ttl">Recent Activity</div>
              <span style={{fontSize:11,color:"var(--muted)",fontWeight:600}}>Last 7 days</span>
            </div>
            <div className="activity-list">
              {ACTIVITY.map((a,i) => (
                <div className="act-item" key={i}>
                  <div className="act-dot-wrap">
                    <div className="act-dot" style={{background:a.color}} />
                    <div className="act-line" />
                  </div>
                  <div>
                    <div className="act-txt">{a.txt}</div>
                    <div className="act-time">{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   USER MANAGEMENT TABLE (Admin only)
══════════════════════════════════════════════ */
function UserTable() {
  const [users, setUsers]       = useState(USERS);
  const [search, setSearch]     = useState("");
  const [filterRole, setFRole]  = useState("all");
  const [filterStat, setFStat]  = useState("all");
  const [modal, setModal]       = useState(null);
  const [toast, setToast]       = useState(null);
  const [addModal, setAddModal] = useState(false);
  const [newUser, setNewUser]   = useState({ name:"", email:"", role:"staff" });

  const showToast = (msg, sub, type="ok") => {
    setToast({ msg, sub, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchQ = u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchR = filterRole==="all" || u.role===filterRole;
    const matchS = filterStat==="all" || u.status===filterStat;
    return matchQ && matchR && matchS;
  });

  const toggleStatus = (u) => {
    setUsers(prev => prev.map(x => x.id===u.id
      ? { ...x, status: x.status==="active"?"inactive":"active" }
      : x));
    showToast(`${u.name} ${u.status==="active"?"deactivated":"activated"}`, "Status updated successfully");
    setModal(null);
  };

  const deleteUser = (u) => {
    setUsers(prev => prev.filter(x => x.id!==u.id));
    showToast(`${u.name} removed`, "User account deleted", "ok");
    setModal(null);
  };

  const addUser = () => {
    if (!newUser.name || !newUser.email) return;
    const u = {
      id: Date.now(), name: newUser.name, email: newUser.email,
      role: newUser.role, status: "pending",
      joined: new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}),
      last: "Never",
      initials: newUser.name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2),
      color: "#1565c0",
    };
    setUsers(prev => [u, ...prev]);
    setAddModal(false);
    setNewUser({ name:"", email:"", role:"staff" });
    showToast("User account created", `Invite sent to ${newUser.email}`);
  };

  const counts = {
    total: users.length,
    active: users.filter(u=>u.status==="active").length,
    admin: users.filter(u=>u.role==="admin").length,
    pending: users.filter(u=>u.status==="pending").length,
  };

  return (
    <div className="page-body">
      {/* Stats */}
      <div className="um-stats fade-up">
        {[
          { ico:"users",    color:"#0a2a5e", bg:"rgba(10,42,94,.08)",  val:counts.total,   lbl:"Total Users" },
          { ico:"check",    color:"#43a047", bg:"var(--ok-pale)",       val:counts.active,  lbl:"Active" },
          { ico:"shield",   color:"#0a2a5e", bg:"rgba(10,42,94,.08)",   val:counts.admin,   lbl:"Admins" },
          { ico:"bell",     color:"#f59e0b", bg:"var(--warn-pale)",     val:counts.pending, lbl:"Pending" },
        ].map(s => (
          <div className="um-stat" key={s.lbl}>
            <div className="um-stat-ico" style={{background:s.bg}}>
              <Icon name={s.ico} size={18} color={s.color} />
            </div>
            <div>
              <div className="um-stat-val">{s.val}</div>
              <div className="um-stat-lbl">{s.lbl}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16,gap:12,flexWrap:"wrap"}} className="fade-up-1">
        <div className="um-controls">
          <div className="search-box">
            <span className="search-ico"><Icon name="search" size={15}/></span>
            <input className="search-inp" placeholder="Search users..." value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <select className="filter-select" value={filterRole} onChange={e=>setFRole(e.target.value)}>
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
          </select>
          <select className="filter-select" value={filterStat} onChange={e=>setFStat(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <button className="btn-add" onClick={() => setAddModal(true)}>
          <Icon name="plus" size={15}/> Add User
        </button>
      </div>

      {/* Table */}
      <div className="table-card fade-up-2">
        <div className="tbl-hdr">
          <div>
            <div className="tbl-ttl">Staff Accounts</div>
            <div className="tbl-count">{filtered.length} of {users.length} users</div>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last Active</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6}>
                <div className="empty">
                  <div className="empty-ico">🔍</div>
                  <div className="empty-txt">No users match your search</div>
                </div>
              </td></tr>
            ) : filtered.map(u => (
              <tr key={u.id}>
                <td>
                  <div className="user-cell">
                    <div className="tbl-av" style={{background:`linear-gradient(135deg,${u.color},#0d3b7a)`}}>{u.initials}</div>
                    <div>
                      <div className="tbl-name">{u.name}</div>
                      <div className="tbl-email">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`tbl-role ${u.role==="admin"?"tr-admin":"tr-staff"}`}>
                    <Icon name={u.role==="admin"?"shield":"user"} size={9}/>
                    {u.role}
                  </span>
                </td>
                <td>
                  <span className={`tbl-status ${u.status==="active"?"ts-active":u.status==="pending"?"ts-pending":"ts-inactive"}`}>
                    ● {u.status}
                  </span>
                </td>
                <td><span className="tbl-last">{u.last}</span></td>
                <td><span className="tbl-joined">{u.joined}</span></td>
                <td>
                  <div className="act-btns">
                    <button className="act-btn edit-btn" title="Edit"><Icon name="edit" size={13}/></button>
                    <button className="act-btn key-btn" title="Reset Password"><Icon name="key" size={13}/></button>
                    <button className="act-btn tog-btn" title={u.status==="active"?"Deactivate":"Activate"}
                      onClick={() => setModal({type:"toggle",user:u})}>
                      <Icon name={u.status==="active"?"x":"check"} size={13}/>
                    </button>
                    <button className="act-btn del-btn" title="Delete" onClick={() => setModal({type:"delete",user:u})}>
                      <Icon name="trash" size={13}/>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pagination">
          <div className="pg-info">Showing {filtered.length} results</div>
          <div className="pg-btns">
            {[1,2,3].map(n => (
              <button key={n} className={`pg-btn${n===1?" active":""}`}>{n}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Toggle modal */}
      {modal?.type==="toggle" && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-hdr">
              <div className="modal-ttl">{modal.user.status==="active"?"Deactivate":"Activate"} Account</div>
              <button className="modal-close" onClick={()=>setModal(null)}><Icon name="x" size={15}/></button>
            </div>
            <div className="modal-body">
              <p style={{fontSize:14,color:"var(--muted)",lineHeight:1.7}}>
                Are you sure you want to <strong>{modal.user.status==="active"?"deactivate":"activate"}</strong> the account for <strong style={{color:"var(--navy)"}}>{modal.user.name}</strong>?
                {modal.user.status==="active" && " They will lose access immediately."}
              </p>
            </div>
            <div className="modal-foot">
              <button className="btn-cancel" onClick={()=>setModal(null)}>Cancel</button>
              <button className="btn-confirm" onClick={()=>toggleStatus(modal.user)}>
                {modal.user.status==="active"?"Deactivate":"Activate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete modal */}
      {modal?.type==="delete" && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-hdr">
              <div className="modal-ttl">Delete Account</div>
              <button className="modal-close" onClick={()=>setModal(null)}><Icon name="x" size={15}/></button>
            </div>
            <div className="modal-body">
              <p style={{fontSize:14,color:"var(--muted)",lineHeight:1.7}}>
                This will <strong style={{color:"var(--danger)"}}>permanently delete</strong> the account for <strong style={{color:"var(--navy)"}}>{modal.user.name}</strong>. This action cannot be undone.
              </p>
            </div>
            <div className="modal-foot">
              <button className="btn-cancel" onClick={()=>setModal(null)}>Cancel</button>
              <button className="btn-confirm btn-danger" onClick={()=>deleteUser(modal.user)}>Delete Account</button>
            </div>
          </div>
        </div>
      )}

      {/* Add User modal */}
      {addModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-hdr">
              <div className="modal-ttl">Add New User</div>
              <button className="modal-close" onClick={()=>setAddModal(false)}><Icon name="x" size={15}/></button>
            </div>
            <div className="modal-body" style={{display:"flex",flexDirection:"column",gap:16}}>
              <div className="field">
                <label className="field-label">Full Name</label>
                <div className="input-wrap">
                  <span className="input-ico"><Icon name="user" size={15}/></span>
                  <input className="inp" placeholder="Dr. Jane Doe" value={newUser.name} onChange={e=>setNewUser(p=>({...p,name:e.target.value}))}/>
                </div>
              </div>
              <div className="field">
                <label className="field-label">Email Address</label>
                <div className="input-wrap">
                  <span className="input-ico"><Icon name="mail" size={15}/></span>
                  <input className="inp" type="email" placeholder="jane@pharmacy.com" value={newUser.email} onChange={e=>setNewUser(p=>({...p,email:e.target.value}))}/>
                </div>
              </div>
              <div className="field">
                <label className="field-label">Role</label>
                <select className="inp" style={{paddingLeft:14}} value={newUser.role} onChange={e=>setNewUser(p=>({...p,role:e.target.value}))}>
                  <option value="staff">Staff Member</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <div style={{background:"var(--warn-pale)",border:"1px solid rgba(245,158,11,.2)",borderRadius:10,padding:"10px 14px",fontSize:12,color:"#92400e",display:"flex",gap:8,alignItems:"center"}}>
                <Icon name="bell" size={13} color="#f59e0b"/> A secure invite link will be emailed to the user.
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn-cancel" onClick={()=>setAddModal(false)}>Cancel</button>
              <button className="btn-confirm" onClick={addUser}>Create Account</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast">
          <div className={`toast-ico ${toast.type}`}>
            <Icon name={toast.type==="ok"?"check":"x"} size={16} color={toast.type==="ok"?"var(--ok)":"var(--danger)"}/>
          </div>
          <div>
            <div className="toast-msg">{toast.msg}</div>
            <div className="toast-sub">{toast.sub}</div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════
   DASHBOARD SHELL
══════════════════════════════════════════════ */
function Dashboard({ role, onLogout }) {
  const [view, setView] = useState("profile");

  const currentUser = role==="admin" ? USERS[0] : USERS[1];

  return (
    <div className="app">
      <Sidebar user={currentUser} onLogout={onLogout} />
      <div className="main">
        <Topbar
          title={view==="profile" ? "My Profile" : "User Management"}
          sub={view==="profile" ? "Your account details and permissions" : "Manage staff accounts and access control"}
          user={currentUser}
        />

        {/* Page switcher */}
        <div style={{display:"flex",gap:8,padding:"14px 32px 0",borderBottom:"1px solid var(--grey)",background:"white"}}>
          {["profile","users"].map(v => (
            (!("users"===v && role!=="admin")) && (
              <button key={v} onClick={()=>setView(v)} style={{
                padding:"9px 18px",borderRadius:"9px 9px 0 0",border:"1px solid",
                borderColor: view===v?"var(--grey) var(--grey) white":"transparent",
                background: view===v?"white":"transparent",
                color: view===v?"var(--navy)":"var(--muted)",
                fontWeight:700,fontSize:13,cursor:"pointer",
                borderBottom: view===v?"1px solid white":"none",
                marginBottom: view===v?"-1px":"0",
                transition:"all .15s",
              }}>
                <span style={{display:"flex",alignItems:"center",gap:7}}>
                  <Icon name={v==="profile"?"user":"users"} size={14}/>
                  {v==="profile" ? "My Profile" : "User Management"}
                </span>
              </button>
            )
          ))}
        </div>

        {view==="profile" && <ProfilePage user={{...currentUser, joined:"Jan 12, 2024"}}/>}
        {view==="users"   && role==="admin" && <UserTable/>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   ROOT — exported as UserManagementApp
   so MediPredictPro.jsx can import it directly
══════════════════════════════════════════════ */
export default function UserManagementApp() {
  const [page, setPage] = useState("login");
  const [role, setRole] = useState("admin");

  return (
    <>
      <style>{CSS}</style>
      {page==="login" && (
        <LoginPage onLogin={r => { setRole(r); setPage("dashboard"); }} />
      )}
      {page==="dashboard" && (
        <Dashboard role={role} onLogout={() => setPage("login")} />
      )}
    </>
  );
}
