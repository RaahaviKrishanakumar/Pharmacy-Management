import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import {
  FileText, BrainCircuit, BellRing, Settings2, Trash2, CheckCircle,
  RefreshCw, Calendar, Download, Search, Plus, X, Filter,
  Printer, FileSpreadsheet, Zap, ShieldAlert, BarChart2,
  SlidersHorizontal, ChevronRight, AlertTriangle, TrendingUp,
  Activity, Package, ClipboardList, Cpu
} from 'lucide-react';
import { toast } from 'react-toastify';
// ⚠ Ensure your App.js / layout includes:
//   import { ToastContainer } from 'react-toastify';
//   import 'react-toastify/dist/ReactToastify.css';
//   <ToastContainer position="top-right" autoClose={3000} />

export default function Reports() {
  const [activeTab, setActiveTab]     = useState('analytics');
  const [jsPDFLoaded, setJsPDFLoaded] = useState(false);

  useEffect(() => {
    if (window.jspdf) { setJsPDFLoaded(true); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload = () => setJsPDFLoaded(true);
    document.head.appendChild(s);
  }, []);

  // ── State ──────────────────────────────────────────────────────────────────
  const API = 'http://localhost:5000/api/reports';

  const [reportPeriod, setReportPeriod]           = useState('custom');
  const [dateRange, setDateRange]                 = useState({ start: '2025-01-01', end: '2025-06-30' });
  const [thresholds, setThresholds]               = useState({ lowStock: 50, expiryDays: 30 });
  const [alertForm, setAlertForm]                 = useState({ type: 'Low Stock', message: '' });
  const [showAlertForm, setShowAlertForm]         = useState(false);
  const [alertSearch, setAlertSearch]             = useState('');
  const [alertStatusFilter, setAlertStatusFilter] = useState('All');
  const [reportTypeFilter, setReportTypeFilter]   = useState('All');
  const [reportDateFilter, setReportDateFilter]   = useState('');
  const [loading, setLoading]                     = useState(false);

  // ── Real data state (from backend) ─────────────────────────────────────────
  const [dashboardData, setDashboardData] = useState({
    totalRevenue: 0, salesByPeriod: [], categoryBreakdown: [],
    totalMedicines: 0, lowStockCount: 0, expiredCount: 0, expiringCount: 0,
    unresolvedAlerts: 0, resolvedAlerts: 0, reportsCount: 0
  });
  const [reportsCache, setReportsCache] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // ── Fetch dashboard data from backend ──────────────────────────────────────
  const fetchDashboard = async () => {
    try {
      const res = await fetch(`${API}/dashboard?start=${dateRange.start}&end=${dateRange.end}`);
      const json = await res.json();
      if (json.success) {
        setDashboardData(json.data);
        if (json.data.totalSalesRecords === 0) toast.info('No sales data found for the selected date range.');
      } else {
        toast.error(json.error || 'Failed to load dashboard data.');
      }
    } catch (err) { console.error('Dashboard fetch error:', err); toast.error('Could not connect to backend.'); }
  };

  const fetchAlerts = async () => {
    try {
      const res = await fetch(`${API}/alerts`);
      const json = await res.json();
      if (json.success) {
        setAlerts(json.data.map(a => ({
          id: a._id, type: a.type, message: a.message,
          status: a.status, date: a.createdAt?.slice(0, 10) || '—'
        })));
      }
    } catch (err) { console.error('Alerts fetch error:', err); }
  };

  const fetchReports = async () => {
    try {
      const res = await fetch(API);
      const json = await res.json();
      if (json.success) {
        setReportsCache(json.data.map((r, i) => {
          const m = (r.description || '').match(/period\s+(\S+)\s+to\s+(\S+)/i);
          const period = m ? `${m[1]} → ${m[2]}` : (r.title || '').replace(/.*—\s*/, '').trim() || '—';
          return {
            id: `RPT-${String(i + 1).padStart(4, '0')}`,
            title: r.title, type: r.moduleSource || 'General',
            generatedBy: 'Admin', dateRange: period,
            generatedAt: r.createdAt?.slice(0, 19).replace('T', ' ') || '—',
            date: r.createdAt?.slice(0, 10) || '—',
            size: '—', _id: r._id, description: r.description, status: r.status
          };
        }));
      }
    } catch (err) { console.error('Reports fetch error:', err); }
  };

  // Load everything on mount + when date range changes
  useEffect(() => {
    setLoading(true);
    Promise.all([fetchDashboard(), fetchAlerts(), fetchReports()])
      .finally(() => setLoading(false));
  }, [dateRange.start, dateRange.end]);

  // ── Derived ────────────────────────────────────────────────────────────────
  const filteredAlerts = alerts.filter(a => {
    const q = alertSearch.toLowerCase();
    return (!q || a.message.toLowerCase().includes(q) || a.type.toLowerCase().includes(q))
        && (alertStatusFilter === 'All' || a.status === alertStatusFilter);
  });
  const reportTypes     = [...new Set(reportsCache.map(r => r.type))];
  const filteredReports = reportsCache.filter(r =>
    (reportTypeFilter === 'All' || r.type === reportTypeFilter) &&
    (!reportDateFilter || r.date === reportDateFilter)
  );

  // ── Chart data from backend ────────────────────────────────────────────────
  // salesByPeriod from backend is [{date:'2026-03-15', sales:1200, count:3}, ...]
  // Group them into display-friendly labels
  const buildSalesData = () => {
    const raw = dashboardData.salesByPeriod;
    if (!raw || raw.length === 0) return [];
    const diffDays = raw.length;
    const fmt = d => `${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;

    if (diffDays <= 7) {
      // Daily labels
      return raw.map(d => {
        const dt = new Date(d.date);
        return { name: `${fmt(dt)} (${dt.toLocaleDateString('en-US',{weekday:'short'})})`, sales: Math.round(d.sales) };
      });
    } else if (diffDays <= 31) {
      // Group into weekly buckets
      const weeks = [];
      for (let i = 0; i < raw.length; i += 7) {
        const chunk = raw.slice(i, i + 7);
        const total = chunk.reduce((s, d) => s + d.sales, 0);
        const s = new Date(chunk[0].date), e = new Date(chunk[chunk.length - 1].date);
        weeks.push({ name: `${fmt(s)} – ${fmt(e)}`, sales: Math.round(total) });
      }
      return weeks;
    } else {
      // Monthly buckets
      const months = {};
      raw.forEach(d => {
        const dt = new Date(d.date);
        const key = dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        months[key] = (months[key] || 0) + d.sales;
      });
      return Object.entries(months).map(([name, sales]) => ({ name, sales: Math.round(sales) }));
    }
  };
  const salesData = buildSalesData();
  // Category data from backend
  const categoryData = dashboardData.categoryBreakdown.length > 0
    ? dashboardData.categoryBreakdown
    : [{ name: 'No Data', value: 1 }];
  const COLORS = ['#16a34a','#2563eb','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#f97316','#6366f1','#84cc16'];

  // ── Validation ─────────────────────────────────────────────────────────────
  const validateDateRange = () => {
    const s = new Date(dateRange.start), e = new Date(dateRange.end);
    if (!dateRange.start || !dateRange.end)    { toast.error('Please set both a start and end date.');        return false; }
    if (isNaN(s) || isNaN(e))                  { toast.error('One or both dates are invalid.');               return false; }
    if (e < s)                                 { toast.error('End date must be on or after the start date.'); return false; }
    return true;
  };

  const selectPeriod = (period) => {
    setReportPeriod(period);
    const fmt = d => d.toISOString().split('T')[0];
    // Use current end date as reference point so periods align with actual data
    const ref = dateRange.end ? new Date(dateRange.end) : new Date();
    if (period === 'weekly') {
      const s = new Date(ref); s.setDate(ref.getDate() - 6);
      setDateRange({ start: fmt(s), end: fmt(ref) });
    } else if (period === 'monthly') {
      const monthStart = new Date(ref.getFullYear(), ref.getMonth(), 1);
      const monthEnd = new Date(ref.getFullYear(), ref.getMonth() + 1, 0);
      setDateRange({ start: fmt(monthStart), end: fmt(monthEnd) });
    }
  };

  // ── PDF ────────────────────────────────────────────────────────────────────
  const generatePDF = async () => {
    if (!validateDateRange()) return;
    if (salesData.length === 0) return toast.error('No sales data for the selected range.');
    if (!jsPDFLoaded)           return toast.error('PDF engine loading, please try again.');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' });
    const W=210, M=18;
    const now    = new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'});
    const pLabel = reportPeriod==='weekly'?'Weekly':reportPeriod==='monthly'?'Monthly':'Custom';

    doc.setFillColor(30,30,30); doc.rect(0,0,W,36,'F');
    doc.setFillColor(60,60,60); doc.rect(0,30,W,6,'F');
    doc.setTextColor(255,255,255); doc.setFont('helvetica','bold'); doc.setFontSize(20);
    doc.text(`${pLabel} Dashboard Summary Report`, M, 16);
    doc.setFontSize(9); doc.setFont('helvetica','normal');
    doc.text(`Generated: ${now}   |   Period: ${dateRange.start} to ${dateRange.end}`, M, 26);

    let y = 50;
    const pc = (n=35) => { if (y+n>272){ doc.addPage(); y=20; } };
    const st = t => {
      pc(20); doc.setFillColor(240,240,240); doc.rect(M,y-5,W-M*2,10,'F');
      doc.setDrawColor(180,180,180); doc.setLineWidth(0.3); doc.line(M,y+5,W-M,y+5);
      doc.setTextColor(30,30,30); doc.setFont('helvetica','bold'); doc.setFontSize(11);
      doc.text(t,M+2,y+2); y+=14;
      doc.setTextColor(30,41,59); doc.setFont('helvetica','normal'); doc.setFontSize(9);
    };
    const kr = items => {
      pc(30); const cw=(W-M*2)/items.length;
      items.forEach((item,i) => {
        const x=M+i*cw; doc.setFillColor(248,248,248); doc.setDrawColor(200,200,200); doc.setLineWidth(0.4);
        doc.roundedRect(x+1,y,cw-3,22,3,3,'FD');
        doc.setFontSize(15); doc.setFont('helvetica','bold'); doc.setTextColor(30,30,30);
        doc.text(item.value,x+cw/2,y+12,{align:'center'});
        doc.setFontSize(7.5); doc.setFont('helvetica','normal'); doc.setTextColor(100,100,100);
        doc.text(item.label,x+cw/2,y+19,{align:'center'});
      }); y+=30;
    };
    const th = cols => {
      pc(12); doc.setFillColor(30,30,30); doc.rect(M,y,W-M*2,8,'F');
      doc.setTextColor(255,255,255); doc.setFont('helvetica','bold'); doc.setFontSize(8);
      let x=M+3; cols.forEach(c=>{ doc.text(c.label,x,y+5.5); x+=c.w; }); y+=8;
    };
    const tr = (cols,vals,shade) => {
      pc(10); if(shade){ doc.setFillColor(245,245,245); doc.rect(M,y,W-M*2,7,'F'); }
      doc.setTextColor(30,30,30); doc.setFont('helvetica','normal'); doc.setFontSize(8);
      let x=M+3; vals.forEach((v,i)=>{ doc.text(String(v).slice(0,38),x,y+5); x+=cols[i].w; }); y+=7;
    };

    st('1. Key Performance Indicators');
    kr([{value:`LKR ${dashboardData.totalRevenue.toLocaleString()}`,label:'Total Revenue'},{value:String(dashboardData.totalMedicines),label:'Total Medicines'},{value:String(dashboardData.unresolvedAlerts),label:'Unresolved Alerts'},{value:String(dashboardData.lowStockCount),label:'Low Stock Items'}]);

    st('2. Medicine-wise Sales Trends');
    const c2=[{label:'Period',w:45},{label:'Units Sold',w:45},{label:'vs Prev',w:45},{label:'Status',w:42}];
    th(c2);
    const ta=['+15% Growth','-25% Decline','+83% Strong','-13% Minor Dip'];
    salesData.slice(0,4).forEach((row,i)=>{ const[v,s]=(ta[i]||'— —').split(' '); tr(c2,[row.name,row.sales.toLocaleString(),v,s],i%2===0); }); y+=4;

    st('3. Category Analytics');
    const c3=[{label:'Category',w:55},{label:'Units',w:35},{label:'Share %',w:35},{label:'Note',w:52}];
    th(c3); const tot=categoryData.reduce((a,c)=>a+c.value,0);
    categoryData.forEach((c,i)=>tr(c3,[c.name,c.value,`${((c.value/tot)*100).toFixed(1)}%`,i===0?'Highest demand':'Stable'],i%2===0)); y+=4;

    st('4. AI Prediction Logs');
    const c4=[{label:'Log ID',w:22},{label:'Model',w:50},{label:'Result',w:65},{label:'Status',w:25}];
    th(c4); aiLogs.forEach((l,i)=>tr(c4,[`L-${l.id}`,l.model,l.result,l.status],i%2===0)); y+=4;

    st('5. System Alerts');
    const c5=[{label:'Date',w:28},{label:'Type',w:45},{label:'Message',w:82},{label:'Status',w:22}];
    th(c5); alerts.forEach((a,i)=>tr(c5,[a.date,a.type,a.message,a.status],i%2===0)); y+=4;

    st('6. Reporting Configuration');
    const c6=[{label:'Parameter',w:80},{label:'Value',w:97}]; th(c6);
    [['Low-Stock Threshold',`${thresholds.lowStock} Units`],['Expiry Warning',`${thresholds.expiryDays} Days`],['Period Start',dateRange.start],['Period End',dateRange.end],['Cached Reports',`${reportsCache.length} file(s)`],['Total Alerts',String(alerts.length)]].forEach(([p,v],i)=>tr(c6,[p,v],i%2===0));

    const tp = doc.internal.getNumberOfPages();
    for (let p=1;p<=tp;p++) {
      doc.setPage(p); doc.setFillColor(30,30,30); doc.rect(0,285,W,12,'F');
      doc.setFontSize(7.5); doc.setTextColor(255,255,255);
      doc.text('MediTrack Intelligence & Reporting  |  Confidential',M,292);
      doc.text(`Page ${p} of ${tp}`,W-M,292,{align:'right'});
    }
    doc.save(`Dashboard_Summary_${dateRange.start}_to_${dateRange.end}.pdf`);
    toast.success('PDF downloaded successfully!');
    // Save report record to backend
    try {
      await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${pLabel} Summary — ${dateRange.start} to ${dateRange.end}`,
          description: `PDF report for period ${dateRange.start} to ${dateRange.end}. Revenue: LKR ${dashboardData.totalRevenue.toLocaleString()}.`,
          moduleSource: 'General', status: 'Reviewed'
        })
      });
      fetchReports();
      fetchDashboard();
    } catch (err) { /* silent — PDF already downloaded */ }
  };

  // ── CSV ────────────────────────────────────────────────────────────────────
  const exportCSV = async () => {
    if (!validateDateRange()) return;
    if (salesData.length === 0) return toast.error('No sales data for the selected range.');
    const tot = categoryData.reduce((a,c)=>a+c.value,0);
    const csv = [
      '--- Sales Trends ---','Period,Units Sold',...salesData.map(d=>`${d.name},${d.sales}`),
      '','--- Categories ---','Category,Units,Share %',...categoryData.map(c=>`${c.name},${c.value},${((c.value/tot)*100).toFixed(1)}%`),
      '','--- Alerts ---','Date,Type,Message,Status',...alerts.map(a=>`${a.date},"${a.type}","${a.message}",${a.status}`)
    ].join('\n');
    const url = URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
    Object.assign(document.createElement('a'),{href:url,download:`Report_${dateRange.start}_to_${dateRange.end}.csv`}).click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported successfully!');
    try {
      await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `CSV Export — ${dateRange.start} to ${dateRange.end}`,
          description: `CSV export for period ${dateRange.start} to ${dateRange.end}`,
          moduleSource: 'General', status: 'Reviewed'
        })
      });
      fetchReports();
      fetchDashboard();
    } catch (err) { /* silent */ }
  };

  // ── Print ──────────────────────────────────────────────────────────────────
  const printPreview = () => {
    if (!validateDateRange()) return;
    if (salesData.length === 0) return toast.error('No sales data for the selected range.');
    const w = window.open('','_blank','width=900,height=700');
    if (!w) return toast.error('Popup blocked. Please allow popups for this site.');
    const pLabel = reportPeriod==='weekly'?'Weekly':reportPeriod==='monthly'?'Monthly':'Custom';
    w.document.write(`<html><head><title>Print Preview</title><style>body{font-family:Arial,sans-serif;padding:40px;color:#222}h1{font-size:22px;border-bottom:2px solid #222;padding-bottom:8px}h2{font-size:16px;margin-top:24px;color:#444}table{width:100%;border-collapse:collapse;margin-top:8px}th,td{text-align:left;padding:6px 10px;border-bottom:1px solid #ddd;font-size:13px}th{background:#f5f5f5;font-weight:700}.meta{font-size:12px;color:#666;margin-top:4px}</style></head><body><h1>${pLabel} Dashboard Summary Report</h1><p class="meta">Period: ${dateRange.start} to ${dateRange.end} &nbsp;|&nbsp; Generated: ${new Date().toLocaleString()}</p><h2>Sales Trends</h2><table><tr><th>Period</th><th>Units Sold</th></tr>${salesData.map(d=>`<tr><td>${d.name}</td><td>${d.sales.toLocaleString()}</td></tr>`).join('')}</table><h2>Categories</h2><table><tr><th>Category</th><th>Units</th></tr>${categoryData.map(c=>`<tr><td>${c.name}</td><td>${c.value}</td></tr>`).join('')}</table><h2>System Alerts (${alerts.length})</h2><table><tr><th>Date</th><th>Type</th><th>Message</th><th>Status</th></tr>${alerts.map(a=>`<tr><td>${a.date}</td><td>${a.type}</td><td>${a.message}</td><td>${a.status}</td></tr>`).join('')}</table></body></html>`);
    w.document.close(); setTimeout(()=>w.print(),400);
    toast.info('Print preview opened.');
  };

  // ── Actions ────────────────────────────────────────────────────────────────
  const forceSystemScan = async () => {
    try {
      toast.info('Scanning medicines for alerts…');
      const res = await fetch(`${API}/alerts/scan?lowStock=${thresholds.lowStock}&expiryDays=${thresholds.expiryDays}`, { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        toast.success(`Scan complete! ${json.newAlerts} new alert(s) from ${json.scanned} medicines.`);
        fetchAlerts(); // refresh from DB
        fetchDashboard();
      } else {
        toast.error(json.error || 'Scan failed');
      }
    } catch (err) { toast.error('Scan request failed.'); }
  };

  const createManualAlert = async (e) => {
    e.preventDefault();
    if (!alertForm.message.trim()) return toast.error('Please enter an alert message.');
    try {
      const res = await fetch(`${API}/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: alertForm.type, message: alertForm.message, status: 'Unresolved' })
      });
      const json = await res.json();
      if (json.success) {
        setAlertForm({ type: 'Low Stock', message: '' });
        setShowAlertForm(false);
        toast.success('New system alert created.');
        fetchAlerts();
        fetchDashboard();
      } else { toast.error(json.error || 'Failed to create alert.'); }
    } catch (err) { toast.error('Failed to create alert.'); }
  };

  const deleteAlert = async (id) => {
    try {
      const res = await fetch(`${API}/alerts/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) { toast.success('Alert permanently removed.'); fetchAlerts(); fetchDashboard(); }
      else toast.error('Failed to delete alert.');
    } catch (err) { toast.error('Failed to delete alert.'); }
  };

  const updateAlertStatus = async (id, cur) => {
    try {
      const newStatus = cur === 'Resolved' ? 'Unresolved' : 'Resolved';
      const res = await fetch(`${API}/alerts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const json = await res.json();
      if (json.success) { toast.success('Alert status updated.'); fetchAlerts(); fetchDashboard(); }
      else toast.error('Failed to update alert.');
    } catch (err) { toast.error('Failed to update alert.'); }
  };

  const handleThresholdChange = (key, val) => setThresholds(prev => ({ ...prev, [key]: val === '' ? '' : Math.max(1, parseInt(val, 10) || 1) }));
  const saveThresholds = (e) => { e.preventDefault(); const ls = parseInt(thresholds.lowStock, 10), ed = parseInt(thresholds.expiryDays, 10); if (isNaN(ls) || ls < 1) return toast.error('Low-stock threshold must be ≥ 1.'); if (isNaN(ed) || ed < 1) return toast.error('Expiry timeframe must be ≥ 1.'); setThresholds({ lowStock: ls, expiryDays: ed }); toast.success('Threshold values updated successfully.'); };
  const clearOldCache = () => { setReportsCache([]); toast.success('Report cache cleared.'); };

  const removeArchivedAlerts = async () => {
    const resolved = alerts.filter(a => a.status === 'Resolved');
    try {
      await Promise.all(resolved.map(a => fetch(`${API}/alerts/${a.id}`, { method: 'DELETE' })));
      toast.success('Resolved alerts removed.');
      fetchAlerts();
      fetchDashboard();
    } catch (err) { toast.error('Failed to remove resolved alerts.'); }
  };

  // ── Reusable components ────────────────────────────────────────────────────
  const FilterPill = ({ label, count, active, onClick, color='green' }) => {
    const ac = { green:'bg-green-600 text-white border-green-600', indigo:'bg-indigo-600 text-white border-indigo-600', orange:'bg-orange-500 text-white border-orange-500' };
    return (
      <button onClick={onClick}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all
          ${active ? ac[color] : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-700'}`}>
        {label}
        {count !== undefined && (
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${active ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-500'}`}>
            {count}
          </span>
        )}
      </button>
    );
  };

  // Stat card used across tabs
  const StatCard = ({ icon, label, value, sub, color='green' }) => {
    const colors = {
      green:  { bg:'bg-green-50',  ring:'ring-green-100', icon:'text-green-600',  val:'text-green-700'  },
      indigo: { bg:'bg-indigo-50', ring:'ring-indigo-100',icon:'text-indigo-600', val:'text-indigo-700' },
      orange: { bg:'bg-orange-50', ring:'ring-orange-100',icon:'text-orange-500', val:'text-orange-700' },
      gray:   { bg:'bg-gray-50',   ring:'ring-gray-100',  icon:'text-gray-500',   val:'text-gray-700'   },
      red:    { bg:'bg-red-50',    ring:'ring-red-100',   icon:'text-red-500',    val:'text-red-700'    },
    };
    const c = colors[color] || colors.green;
    return (
      <div className={`flex items-center gap-4 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm ring-1 ${c.ring}`}>
        <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center shrink-0`}>
          <span className={c.icon}>{icon}</span>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider truncate">{label}</p>
          <p className={`text-2xl font-bold leading-none mt-0.5 ${c.val}`}>{value}</p>
          {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
        </div>
      </div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-5 min-w-0 overflow-hidden">

      {/* PAGE HEADER */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Intelligence &amp; Reporting</h2>
          <p className="text-sm text-gray-500 mt-0.5">Analytics, AI predictions, system alerts and configuration</p>
        </div>
        {/* Quick stats pill */}
        <div className="hidden md:flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/>
          <span className="text-xs font-medium text-gray-600">
            {dashboardData.unresolvedAlerts} unresolved alert{dashboardData.unresolvedAlerts!==1?'s':''}
          </span>
          <span className="text-gray-300 mx-1">·</span>
          <span className="text-xs font-medium text-gray-600">
            {dashboardData.totalMedicines} medicine{dashboardData.totalMedicines!==1?'s':''} tracked
          </span>
        </div>
      </div>

      {/* TAB BAR */}
      <div className="flex border-b border-gray-200 gap-0.5">
        {[
          { id:'analytics',   icon:<BarChart2 size={14}/>,         label:'Analytics & Reports'  },
          { id:'alerts',      icon:<BellRing size={14}/>,          label:'System Alerts',
            badge: alerts.filter(a=>a.status==='Unresolved').length || null },
          { id:'settings',    icon:<SlidersHorizontal size={14}/>, label:'Configs & Archives'    }
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`relative inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-all
              ${activeTab === tab.id
                ? 'border-green-600 text-green-700'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-200'}`}>
            {tab.icon}{tab.label}
            {tab.badge && (
              <span className="flex items-center justify-center w-4 h-4 rounded-full bg-orange-500 text-white text-[9px] font-bold">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════
          TAB 1 — ANALYTICS & REPORTS
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          {loading && (
            <div className="text-center py-4">
              <RefreshCw size={20} className="animate-spin inline-block text-green-600"/>
              <span className="text-sm text-gray-500 ml-2">Loading dashboard data…</span>
            </div>
          )}

          {/* KPI stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={<Activity size={18}/>}      label="Total Revenue"       value={`LKR ${dashboardData.totalRevenue.toLocaleString()}`} sub={`${dateRange.start} to ${dateRange.end}`} color="green"  />
            <StatCard icon={<Package size={18}/>}       label="Unresolved Alerts"   value={dashboardData.unresolvedAlerts}                       sub="need attention"   color="orange" />
            <StatCard icon={<Cpu size={18}/>}           label="Total Medicines"     value={dashboardData.totalMedicines}                         sub={`${dashboardData.lowStockCount} low stock`} color="indigo" />
            <StatCard icon={<ClipboardList size={18}/> }label="Reports"             value={dashboardData.reportsCount}                           sub="in database"      color="gray"   />
          </div>

          {/* Toolbar */}
          <div className="bg-white border border-gray-200 rounded-2xl px-4 sm:px-5 py-4 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4">
              <div className="flex items-center gap-2 shrink-0">
                <Calendar size={14} className="text-gray-400 shrink-0"/>
                <div className="flex bg-gray-100 rounded-xl p-1 gap-0.5">
                  {[['weekly','Weekly'],['monthly','Monthly'],['custom','Custom']].map(([p,l]) => (
                    <button key={p} onClick={() => selectPeriod(p)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all
                        ${reportPeriod===p ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700'}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <input type="date"
                  value={dateRange.start} disabled={reportPeriod!=='custom'}
                  onChange={e => setDateRange({...dateRange,start:e.target.value})}
                  className={`h-9 px-3 text-sm rounded-lg border transition-colors outline-none w-[150px]
                    ${reportPeriod==='custom' ? 'border-gray-300 bg-white text-gray-800 focus:border-green-500 focus:ring-2 focus:ring-green-100' : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'}`}/>
                <span className="text-gray-300 select-none">→</span>
                <input type="date"
                  value={dateRange.end} disabled={reportPeriod!=='custom'}
                  onChange={e => setDateRange({...dateRange,end:e.target.value})}
                  className={`h-9 px-3 text-sm rounded-lg border transition-colors outline-none w-[150px]
                    ${reportPeriod==='custom' ? 'border-gray-300 bg-white text-gray-800 focus:border-green-500 focus:ring-2 focus:ring-green-100' : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'}`}/>
                {reportPeriod!=='custom' && <span className="text-[11px] text-gray-400 font-medium">Auto-set</span>}
              </div>

              <div className="flex items-center gap-2 lg:ml-auto flex-wrap">
                <button onClick={generatePDF}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-green-600 hover:bg-green-700 active:scale-95 text-white text-sm font-semibold transition-all shadow-sm">
                  <Download size={14}/> Export PDF
                </button>
                <button onClick={exportCSV}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium transition-colors">
                  <FileSpreadsheet size={14} className="text-green-600"/> CSV
                </button>
                <button onClick={printPreview}
                  className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium transition-colors">
                  <Printer size={14} className="text-gray-400"/> Print
                </button>
              </div>
            </div>
          </div>

          {/* Generated reports table */}
          {reportsCache.length > 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between px-5 py-4 border-b border-gray-100 gap-3">
                <div>
                  <h3 className="font-semibold text-gray-900">Generated Reports</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">{filteredReports.length} of {reportsCache.length} records</p>
                </div>
                <div className="flex gap-2 items-center flex-wrap">
                  <Filter size={13} className="text-gray-400"/>
                  <select className="h-8 px-3 text-xs rounded-lg border border-gray-200 bg-gray-50 text-gray-600 outline-none focus:border-green-400"
                    value={reportTypeFilter} onChange={e=>setReportTypeFilter(e.target.value)}>
                    <option value="All">All Types</option>
                    {reportTypes.map(t=><option key={t} value={t}>{t}</option>)}
                  </select>
                  <input type="date" className="h-8 px-3 text-xs rounded-lg border border-gray-200 bg-gray-50 text-gray-600 outline-none focus:border-green-400"
                    value={reportDateFilter} onChange={e=>setReportDateFilter(e.target.value)}/>
                  {(reportTypeFilter!=='All'||reportDateFilter) && (
                    <button className="text-xs text-gray-400 hover:text-gray-700 font-medium px-1"
                      onClick={()=>{setReportTypeFilter('All');setReportDateFilter('');}}>Clear</button>
                  )}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-[11px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                      {['Report ID','Title','Type','Generated By','Generated At','Size'].map(h=>(
                        <th key={h} className="px-5 py-3 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredReports.map(r => (
                      <tr key={r.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="px-5 py-3.5 font-mono text-xs text-gray-400 whitespace-nowrap">{r.id}</td>
                        <td className="px-5 py-3.5 font-medium text-gray-800 max-w-xs truncate">{r.title||r.type}</td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-xs font-medium">{r.type}</span>
                        </td>
                        <td className="px-5 py-3.5 text-gray-500 text-xs">{r.generatedBy||'—'}</td>
                        <td className="px-5 py-3.5 text-gray-500 text-xs whitespace-nowrap">{r.generatedAt||r.date}</td>
                        <td className="px-5 py-3.5 text-gray-500 text-xs">{r.size}</td>
                      </tr>
                    ))}
                    {filteredReports.length===0 && (
                      <tr><td colSpan="6" className="px-5 py-10 text-center text-gray-400 text-sm">No reports match the selected filters.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold text-gray-900">Medicine-wise Sales Trends</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">Units sold per period</p>
                </div>
                <TrendingUp size={16} className="text-green-500"/>
              </div>
              {salesData.length===0 ? (
                <div className="h-64 flex items-center justify-center text-gray-400 text-sm rounded-xl bg-gray-50 border border-dashed border-gray-200">
                  Select a valid date range to display chart.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesData} barSize={26}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6"/>
                      <XAxis dataKey="name" tick={{fill:'#9ca3af',fontSize:11}} axisLine={false} tickLine={false}/>
                      <YAxis tick={{fill:'#9ca3af',fontSize:11}} axisLine={false} tickLine={false}/>
                      <RechartsTooltip cursor={{fill:'#f0fdf4'}} contentStyle={{borderRadius:10,border:'1px solid #e5e7eb',fontSize:12}}/>
                      <Bar dataKey="sales" fill="#16a34a" radius={[6,6,0,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col">
              <div className="mb-1">
                <h3 className="font-semibold text-gray-900">Category Analytics</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Sales by category</p>
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} innerRadius={52} outerRadius={75} paddingAngle={4} dataKey="value">
                      {categoryData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                    </Pie>
                    <RechartsTooltip contentStyle={{borderRadius:10,border:'1px solid #e5e7eb',fontSize:12}}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-auto space-y-2.5 pt-2">
                {categoryData.map((c,i) => (
                  <div key={c.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{backgroundColor:COLORS[i]}}/>
                      {c.name}
                    </span>
                    <span className="text-sm font-semibold text-gray-800">{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB 3 — SYSTEM ALERTS
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'alerts' && (
        <div className="space-y-5">

          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-4">
            <StatCard icon={<BellRing size={18}/>}    label="Total Alerts"      value={alerts.length}                                      sub="on record"      color="gray"   />
            <StatCard icon={<AlertTriangle size={18}/>}label="Unresolved"       value={alerts.filter(a=>a.status==='Unresolved').length}   sub="need action"    color="orange" />
            <StatCard icon={<CheckCircle size={18}/>} label="Resolved"          value={alerts.filter(a=>a.status==='Resolved').length}    sub="completed"      color="green"  />
          </div>

          {/* Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 via-white to-amber-50/40 px-6 py-5">
            <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-orange-100/50 pointer-events-none"/>
            <div className="absolute right-28 -bottom-6 w-20 h-20 rounded-full bg-amber-200/30 pointer-events-none"/>
            <div className="relative flex items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-200/60 shrink-0">
                  <ShieldAlert size={21} className="text-white"/>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">Active Alert Engine</h3>
                  <p className="text-orange-600 text-sm mt-0.5">Monitor low-stock, expiry, and reorder alerts in real time.</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button onClick={forceSystemScan}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 text-orange-700 text-sm font-semibold transition-all">
                  <Search size={14}/> Auto-Scan
                </button>
                <button onClick={() => setShowAlertForm(!showAlertForm)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 active:scale-95 text-white text-sm font-semibold transition-all shadow-md shadow-green-200">
                  <Plus size={14}/> Add Alert
                </button>
              </div>
            </div>
          </div>

          {/* Create alert form */}
          {showAlertForm && (
            <div className="bg-white border border-blue-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-800 flex items-center gap-2 text-sm">
                  <Plus size={14} className="text-blue-600"/> Create New System Alert
                </h4>
                <button onClick={()=>setShowAlertForm(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                  <X size={15}/>
                </button>
              </div>
              <form onSubmit={createManualAlert} className="flex gap-3 items-end flex-wrap">
                <div className="w-52">
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Alert Type</label>
                  <select className="w-full h-9 px-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    value={alertForm.type} onChange={e=>setAlertForm({...alertForm,type:e.target.value})}>
                    <option>Low Stock</option>
                    <option>Expiry Warning</option>
                    <option>Reorder Recommendation</option>
                    <option>System Error</option>
                  </select>
                </div>
                <div className="flex-1 min-w-48">
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                    Message <span className="text-red-400 normal-case font-normal">*</span>
                  </label>
                  <input type="text" required
                    className="w-full h-9 px-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    placeholder="e.g. Amoxicillin dropped below 30 units"
                    value={alertForm.message} onChange={e=>setAlertForm({...alertForm,message:e.target.value})}/>
                </div>
                <button type="submit"
                  className="h-9 px-5 rounded-lg bg-green-600 hover:bg-green-700 active:scale-95 text-white text-sm font-semibold transition-all shrink-0">
                  Create
                </button>
              </form>
            </div>
          )}

          {/* Search + filter row */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative w-64">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
              <input type="text" placeholder="Search alerts…"
                className="w-full h-9 pl-8 pr-3 text-sm rounded-lg border border-gray-200 bg-white text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                value={alertSearch} onChange={e=>setAlertSearch(e.target.value)}/>
            </div>
            <div className="h-4 w-px bg-gray-200"/>
            {[['All',alerts.length],['Unresolved',alerts.filter(a=>a.status==='Unresolved').length],['Resolved',alerts.filter(a=>a.status==='Resolved').length]].map(([s,n]) => (
              <FilterPill key={s} label={s} count={n} active={alertStatusFilter===s} onClick={()=>setAlertStatusFilter(s)} color="orange"/>
            ))}
            {(alertSearch||alertStatusFilter!=='All') && (
              <button className="text-xs text-gray-400 hover:text-gray-700 font-medium"
                onClick={()=>{setAlertSearch('');setAlertStatusFilter('All');}}>Clear</button>
            )}
          </div>

          {/* Alerts table */}
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Message</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredAlerts.map(a => (
                  <tr key={a.id} className={`transition-colors hover:bg-gray-50/60 ${a.status==='Resolved'?'opacity-50':''}`}>
                    <td className="px-5 py-4 text-xs text-gray-500 font-medium whitespace-nowrap">{a.date}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                        ${a.type.includes('Stock')   ? 'bg-red-50   text-red-700   ring-1 ring-red-100'    :
                          a.type.includes('Expiry')  ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-100'  :
                          a.type.includes('Reorder') ? 'bg-blue-50  text-blue-700  ring-1 ring-blue-100'   :
                          'bg-gray-100 text-gray-600'}`}>
                        <AlertTriangle size={10} className="shrink-0"/>{a.type}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-700 text-sm">{a.message}</td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                        ${a.status==='Resolved' ? 'bg-green-50 text-green-700 ring-1 ring-green-100' : 'bg-orange-50 text-orange-700 ring-1 ring-orange-100'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${a.status==='Resolved'?'bg-green-500':'bg-orange-500'}`}/>
                        {a.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1.5 justify-end">
                        <button onClick={()=>updateAlertStatus(a.id,a.status)}
                          className={`inline-flex items-center gap-1.5 h-7 px-3 rounded-lg text-xs font-semibold border transition-all
                            ${a.status==='Resolved' ? 'border-gray-200 text-gray-500 hover:bg-gray-50' : 'border-green-200 bg-green-50 text-green-700 hover:bg-green-100'}`}>
                          {a.status==='Resolved' ? <><RefreshCw size={11}/>Unresolve</> : <><CheckCircle size={11}/>Resolve</>}
                        </button>
                        <button onClick={()=>deleteAlert(a.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-colors">
                          <Trash2 size={13}/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredAlerts.length===0 && (
                  <tr>
                    <td colSpan="5" className="py-14 text-center">
                      <CheckCircle size={30} className="mx-auto mb-3 text-gray-200"/>
                      <p className="text-gray-400 text-sm">
                        {alerts.length===0 ? 'No active alerts — system operating normally.' : 'No alerts match your search or filter.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB 4 — CONFIGS & ARCHIVES
      ══════════════════════════════════════════════════════ */}
      {activeTab === 'settings' && (
        <div className="space-y-5">

          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-4">
            <StatCard icon={<FileText size={18}/>}     label="Cached Reports"   value={reportsCache.length}                                 sub="in storage"     color="gray"   />
            <StatCard icon={<BrainCircuit size={18}/> }label="Outdated Logs"    value={aiLogs.filter(a=>a.status==='Outdated').length}      sub="pending purge"  color="orange" />
            <StatCard icon={<CheckCircle size={18}/>}  label="Resolved Alerts"  value={alerts.filter(a=>a.status==='Resolved').length}     sub="archivable"     color="green"  />
          </div>

          <div className="grid grid-cols-2 gap-5">

            {/* Threshold settings */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-900 flex items-center justify-center shrink-0">
                  <SlidersHorizontal size={16} className="text-white"/>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Threshold Values</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">Alert trigger parameters for the reporting engine</p>
                </div>
              </div>
              <div className="p-6">
                <form onSubmit={saveThresholds} className="space-y-5">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                      Low-Stock Threshold <span className="normal-case font-normal text-gray-400">(units, min 1)</span>
                    </label>
                    <input type="number" min="1"
                      className="w-full h-10 px-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-colors"
                      value={thresholds.lowStock}
                      onChange={e=>handleThresholdChange('lowStock', e.target.value)}/>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                      Expiry Warning Timeframe <span className="normal-case font-normal text-gray-400">(days, min 1)</span>
                    </label>
                    <input type="number" min="1"
                      className="w-full h-10 px-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-colors"
                      value={thresholds.expiryDays}
                      onChange={e=>handleThresholdChange('expiryDays', e.target.value)}/>
                  </div>
                  {/* Live preview */}
                  <div className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 space-y-1">
                    <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Current Values</p>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Low-Stock threshold</span><span className="font-semibold text-gray-800">{thresholds.lowStock} units</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Expiry warning</span><span className="font-semibold text-gray-800">{thresholds.expiryDays} days</span></div>
                  </div>
                  <button type="submit"
                    className="w-full h-10 rounded-lg bg-green-600 hover:bg-green-700 active:scale-95 text-white text-sm font-semibold transition-all shadow-sm">
                    Save Configuration
                  </button>
                </form>
              </div>
            </div>

            {/* Archive destructions */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
                  <Trash2 size={16} className="text-white"/>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Archive Destructions</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">Permanently remove resolved and outdated records</p>
                </div>
              </div>
              <div className="p-6">
                <p className="text-sm text-gray-500 mb-5">
                  Delete resolved logs, clear analytics caches, and remove temporary snapshots. These actions cannot be undone.
                </p>
                <div className="space-y-2.5">
                  {[
                    { icon:<FileText size={15}/>,     label:'Delete Temporary Generated Reports', count:reportsCache.length,                                fn:clearOldCache            },
                    { icon:<BrainCircuit size={15}/>, label:'Delete Outdated Prediction Logs',    count:aiLogs.filter(a=>a.status==='Outdated').length,    fn:purgeOutdatedPredictions },
                    { icon:<CheckCircle size={15}/>,  label:'Remove Resolved/Archived Alerts',   count:alerts.filter(a=>a.status==='Resolved').length,    fn:removeArchivedAlerts     },
                  ].map(({icon,label,count,fn}) => (
                    <button key={label} onClick={fn}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 transition-colors group">
                      <span className="flex items-center gap-2.5 text-sm font-medium">{icon}{label}</span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-5 h-5 flex items-center justify-center rounded-full bg-red-200 text-red-800 text-[10px] font-bold">{count}</span>
                        <ChevronRight size={13} className="opacity-40 group-hover:opacity-70 transition-opacity"/>
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-5 pt-4 border-t border-gray-100 text-[11px] text-gray-400 text-center leading-relaxed">
                  ⚠ These actions are irreversible and bypass the standard soft-delete pipeline.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}