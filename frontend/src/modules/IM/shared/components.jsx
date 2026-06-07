// ═══════════════════════════════════════════
//  MEDIPREDICT PRO — SHARED COMPONENTS
// ═══════════════════════════════════════════

// ── Logo ──────────────────────────────────
export const Logo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="mp-gn" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0a2a5e" /><stop offset="100%" stopColor="#0d3b7a" />
      </linearGradient>
      <linearGradient id="mp-gs" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#c0cfe8" /><stop offset="50%" stopColor="#e8eef8" /><stop offset="100%" stopColor="#8899bb" />
      </linearGradient>
      <filter id="mp-f"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <polygon points="50,4 93,27 93,73 50,96 7,73 7,27" fill="url(#mp-gs)"/>
    <polygon points="50,10 87,30 87,70 50,90 13,70 13,30" fill="url(#mp-gn)"/>
    <g stroke="#00d4ff" strokeWidth="1.8" fill="none" opacity="0.85">
      <line x1="50" y1="14" x2="50" y2="26"/><line x1="38" y1="18" x2="38" y2="26"/><line x1="62" y1="18" x2="62" y2="26"/>
      <circle cx="38" cy="26" r="2.5" fill="#00d4ff" stroke="none"/><circle cx="62" cy="26" r="2.5" fill="#00d4ff" stroke="none"/>
    </g>
    <g stroke="#00d4ff" strokeWidth="1.8" fill="none" opacity="0.85">
      <line x1="50" y1="74" x2="50" y2="86"/><line x1="40" y1="74" x2="40" y2="82"/><line x1="60" y1="74" x2="60" y2="82"/>
      <circle cx="40" cy="82" r="2.5" fill="#00d4ff" stroke="none"/><circle cx="60" cy="82" r="2.5" fill="#00d4ff" stroke="none"/>
    </g>
    <text x="50" y="66" textAnchor="middle" fontFamily="Arial Black,sans-serif" fontWeight="900" fontSize="38" fill="white" opacity="0.95">M</text>
    <g transform="translate(50,52) rotate(-35)" filter="url(#mp-f)">
      <rect x="-14" y="-7" width="14" height="14" fill="#00d4ff" opacity="0.9"/>
      <ellipse cx="-14" cy="0" rx="7" ry="7" fill="#00bcd4"/>
      <rect x="0" y="-7" width="14" height="14" fill="white" opacity="0.85"/>
      <ellipse cx="14" cy="0" rx="7" ry="7" fill="#e8eef8"/>
      <line x1="0" y1="-7" x2="0" y2="7" stroke="#c0cfe8" strokeWidth="1.2"/>
    </g>
  </svg>
);

// ── Icon ──────────────────────────────────
const ICONS = {
  eye:         <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
  eyeOff:      <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>,
  mail:        <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
  lock:        <><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></>,
  user:        <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  users:       <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>,
  shield:      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
  edit:        <><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
  trash:       <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></>,
  search:      <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
  plus:        <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  minus:       <line x1="5" y1="12" x2="19" y2="12"/>,
  check:       <polyline points="20 6 9 17 4 12"/>,
  x:           <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  logout:      <><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
  key:         <><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></>,
  bell:        <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></>,
  activity:    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
  package:     <><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></>,
  pill:        <><path d="M10.5 20H4a2 2 0 01-2-2V6a2 2 0 012-2h16a2 2 0 012 2v6"/><path d="M16 2v4M8 2v4M3 10h18"/><circle cx="18" cy="18" r="4"/><path d="M15.5 15.5l5 5"/></>,
  truck:       <><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></>,
  barChart:    <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
  receipt:     <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="15" y2="13"/></>,
  cart:        <><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.99-1.61L23 6H6"/></>,
  calendar:    <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
  alert:       <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  clock:       <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>,
  trend:       <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
  home:        <><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
  brain:       <><path d="M9.5 2A2.5 2.5 0 0112 4.5v15a2.5 2.5 0 01-5 0V7a4 4 0 000-8 4 4 0 012.5.93"/><path d="M14.5 2A2.5 2.5 0 0112 4.5v15a2.5 2.5 0 005 0V7a4 4 0 000-8 4 4 0 01-2.5.93"/></>,
  sliders:     <><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></>,
  printer:     <><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></>,
  download:    <><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
  chevronDown: <polyline points="6 9 12 15 18 9"/>,
  filter:      <><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></>,
  building:    <><rect x="1" y="3" width="15" height="18"/><rect x="16" y="8" width="7" height="13"/><rect x="4" y="7" width="3" height="3"/><rect x="8" y="7" width="3" height="3"/><rect x="4" y="12" width="3" height="3"/><rect x="8" y="12" width="3" height="3"/><rect x="4" y="17" width="3" height="3"/><rect x="8" y="17" width="3" height="3"/></>,
  phone:       <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.06 1.18 2 2 0 012 .06h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 14.92z"/>,
  globe:       <><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></>,
  ai:          <><path d="M12 2a10 10 0 110 20 10 10 0 010-20z"/><path d="M12 8v4l3 3"/></>,
  money:       <><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
};

export const Icon = ({ name, size = 16, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {ICONS[name] || null}
  </svg>
);

// ── Toast hook ────────────────────────────
export function useToast() {
  const { useState } = require('react');
  const [toast, setToast] = useState(null);
  const show = (msg, sub = '', type = 'ok') => {
    setToast({ msg, sub, type });
    setTimeout(() => setToast(null), 3000);
  };
  return [toast, show];
}

// ── Toast UI ──────────────────────────────
export const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <div className="toast">
      <div className={`toast-ico ${toast.type}`}>
        <Icon name={toast.type === 'ok' ? 'check' : toast.type === 'warn' ? 'alert' : 'x'}
          size={15} color={toast.type === 'ok' ? 'var(--ok)' : toast.type === 'warn' ? 'var(--warn)' : 'var(--danger)'} />
      </div>
      <div>
        <div className="toast-msg">{toast.msg}</div>
        {toast.sub && <div className="toast-sub">{toast.sub}</div>}
      </div>
    </div>
  );
};

// ── Modal base ────────────────────────────
export const Modal = ({ title, onClose, footer, children, maxWidth = 480 }) => (
  <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="modal" style={{ maxWidth }}>
      <div className="modal-hdr">
        <div className="modal-ttl">{title}</div>
        <button className="modal-close" onClick={onClose}><Icon name="x" size={14} /></button>
      </div>
      <div className="modal-body">{children}</div>
      {footer && <div className="modal-foot">{footer}</div>}
    </div>
  </div>
);
