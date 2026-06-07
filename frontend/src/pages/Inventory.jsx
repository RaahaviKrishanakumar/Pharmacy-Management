import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  AlertCircle, Clock, Package, Search, Plus, Edit2, Trash2,
  X, CheckCircle, RefreshCw, Filter, Archive, ShieldAlert,
  Layers, CalendarX, TrendingDown, BarChart2, AlertTriangle
} from 'lucide-react';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

// ─── DEMO DATA ──────────────────────────────────────────────
const DEMO_INVENTORY = [
  { _id: 'inv1', medicineName: 'Amoxicillin 500mg', sku: 'AMX-500', category: 'Antibiotic', quantity: 15, threshold: 50, unitCost: 8.00, status: 'Low Stock' },
  { _id: 'inv2', medicineName: 'Ibuprofen 200mg', sku: 'IBU-200', category: 'Painkiller', quantity: 200, threshold: 100, unitCost: 3.50, status: 'In Stock' },
  { _id: 'inv3', medicineName: 'Cetirizine 10mg', sku: 'CET-10', category: 'Antihistamine', quantity: 0, threshold: 30, unitCost: 5.20, status: 'Out of Stock' },
  { _id: 'inv4', medicineName: 'Paracetamol 500mg', sku: 'PCM-500', category: 'Painkiller', quantity: 80, threshold: 60, unitCost: 2.50, status: 'In Stock' },
  { _id: 'inv5', medicineName: 'Vitamin C 1000mg', sku: 'VIT-C1G', category: 'Supplement', quantity: 8, threshold: 50, unitCost: 3.00, status: 'Low Stock' },
];

const DEMO_BATCHES = [
  { _id: 'bat1', batchNumber: 'AMX-001', medicineName: 'Amoxicillin 500mg', quantity: 200, unitCost: 8.00, supplier: 'MediCorp Global', expiryDate: '2027-06-01', receivedDate: '2026-01-10' },
  { _id: 'bat2', batchNumber: 'IBU-992', medicineName: 'Ibuprofen 200mg', quantity: 150, unitCost: 3.50, supplier: 'Pharma Plus Inc', expiryDate: new Date(Date.now() + 18 * 86400000).toISOString().split('T')[0], receivedDate: '2026-02-05' },
  { _id: 'bat3', batchNumber: 'CET-114', medicineName: 'Cetirizine 10mg', quantity: 100, unitCost: 5.20, supplier: 'HealthInc', expiryDate: new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0], receivedDate: '2025-10-01' },
  { _id: 'bat4', batchNumber: 'VIT-330', medicineName: 'Vitamin C 1000mg', quantity: 300, unitCost: 3.00, supplier: 'Local Distributors LLC', expiryDate: '2028-03-15', receivedDate: '2026-03-01' },
];

const DEMO_ALERTS = [
  { _id: 'al1', type: 'Low Stock', medicine: 'Amoxicillin 500mg', current: 15, threshold: 50, status: 'Active', date: '2026-03-24' },
  { _id: 'al2', type: 'Out of Stock', medicine: 'Cetirizine 10mg', current: 0, threshold: 30, status: 'Active', date: '2026-03-23' },
  { _id: 'al3', type: 'Low Stock', medicine: 'Vitamin C 1000mg', current: 8, threshold: 50, status: 'Resolved', date: '2026-03-20' },
];

const EMPTY_INV = { medicineName: '', sku: '', category: '', quantity: 0, threshold: 50, unitCost: 0 };
const EMPTY_BATCH = { batchNumber: '', medicineName: '', quantity: 0, unitCost: 0, supplier: '', expiryDate: '', receivedDate: new Date().toISOString().split('T')[0] };

export default function Inventory() {
  const [activeTab, setActiveTab] = useState('master');
  const [loading, setLoading] = useState(false);

  // ─── INVENTORY MASTER STATE ───────────────────────────────
  const [inventory, setInventory] = useState(DEMO_INVENTORY);
  const [invSearch, setInvSearch] = useState('');
  const [invCategory, setInvCategory] = useState('');
  const [invStatus, setInvStatus] = useState('');
  const [showInvModal, setShowInvModal] = useState(false);
  const [editingInv, setEditingInv] = useState(null);
  const [invForm, setInvForm] = useState(EMPTY_INV);

  // ─── BATCH STATE ──────────────────────────────────────────
  const [batches, setBatches] = useState(DEMO_BATCHES);
  const [batchSearch, setBatchSearch] = useState('');
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [batchForm, setBatchForm] = useState(EMPTY_BATCH);

  // ─── ALERTS STATE ─────────────────────────────────────────
  const [stockAlerts, setStockAlerts] = useState(DEMO_ALERTS);
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [alertForm, setAlertForm] = useState({ type: 'Low Stock', medicine: '', current: 0, threshold: 50 });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/ims/medicines');
      if (Array.isArray(data)) {
        const mapped = data.map(m => {
          const qty = Number(m.quantity) || 0;
          const threshold = Number(m.threshold) || 50;
          let statusBadge = 'In Stock';
          if (qty <= 0) statusBadge = 'Out of Stock';
          else if (qty < threshold) statusBadge = 'Low Stock';
          
          return {
            _id: m._id,
            medicineName: m.name,
            sku: m.medicineId || m.sku || 'N/A',
            category: m.category || 'General',
            quantity: qty,
            threshold: threshold,
            unitCost: m.price || 0,
            status: statusBadge
          };
        });
        setInventory(mapped);
        
        const liveAlerts = mapped
          .filter(i => i.quantity < i.threshold)
          .map(i => ({
             _id: `alert-${i._id}`,
             type: i.quantity <= 0 ? 'Out of Stock' : 'Low Stock',
             medicine: i.medicineName,
             current: i.quantity,
             threshold: i.threshold,
             status: 'Active',
             date: new Date().toISOString().split('T')[0]
          }));
        setStockAlerts(liveAlerts);
      }
    } catch (err) {
      toast.error('API Error: Showing offline DEMO inventory data.');
    } finally {
      setLoading(false);
    }
  };

  // ─── EXPIRY HELPERS ───────────────────────────────────────
  const getExpiryInfo = (dateStr) => {
    if (!dateStr) return { label: 'No Date', color: 'bg-gray-100 text-gray-500', days: null };
    const days = Math.floor((new Date(dateStr) - new Date()) / 86400000);
    if (days < 0) return { label: 'Expired', color: 'bg-red-100 text-red-700 border border-red-200', days };
    if (days <= 30) return { label: `Critical (${days}d)`, color: 'bg-red-100 text-red-700 border border-red-200', days };
    if (days <= 90) return { label: `Expiring (${days}d)`, color: 'bg-yellow-100 text-yellow-700 border border-yellow-200', days };
    return { label: `Good (${days}d)`, color: 'bg-green-100 text-green-700 border border-green-200', days };
  };

  const getStockBadge = (qty, threshold) => {
    if (qty <= 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-700 border border-red-200' };
    if (qty < threshold) return { label: 'Low Stock', color: 'bg-yellow-100 text-yellow-700 border border-yellow-200' };
    return { label: 'In Stock', color: 'bg-green-100 text-green-700 border border-green-200' };
  };

  // ═══════════════════════════════════════════════════════════
  // INVENTORY MASTER CRUD
  // ═══════════════════════════════════════════════════════════
  const openInvModal = (item = null) => {
    setEditingInv(item?._id || null);
    setInvForm(item ? { medicineName: item.medicineName, sku: item.sku, category: item.category, quantity: item.quantity, threshold: item.threshold, unitCost: item.unitCost } : EMPTY_INV);
    setShowInvModal(true);
  };

  const saveInventory = async (e) => {
    e.preventDefault();
    const badge = getStockBadge(Number(invForm.quantity), Number(invForm.threshold));
    const payload = { ...invForm, quantity: Number(invForm.quantity), threshold: Number(invForm.threshold), unitCost: Number(invForm.unitCost), status: badge.label };
    try {
      if (editingInv) {
        await API.put(`/im/inventory/${editingInv}`, payload);
        setInventory(inventory.map(i => i._id === editingInv ? { ...i, ...payload } : i));
        toast.success('Inventory record updated. Alerts recalculated.');
      } else {
        const res = await API.post('/im/inventory', payload);
        setInventory([...inventory, res.data?.data || { ...payload, _id: Date.now().toString() }]);
        toast.success('New inventory entry created.');
      }
    } catch {
      if (editingInv) {
        setInventory(inventory.map(i => i._id === editingInv ? { ...i, ...payload } : i));
      } else {
        setInventory([...inventory, { ...payload, _id: Date.now().toString() }]);
      }
      toast.success(editingInv ? 'Inventory updated (offline).' : 'Inventory entry added (offline).');
    }
    // Auto-generate alert if below threshold
    if (Number(invForm.quantity) < Number(invForm.threshold)) {
      const type = Number(invForm.quantity) <= 0 ? 'Out of Stock' : 'Low Stock';
      setStockAlerts(prev => [{ _id: Date.now().toString(), type, medicine: invForm.medicineName, current: Number(invForm.quantity), threshold: Number(invForm.threshold), status: 'Active', date: new Date().toISOString().split('T')[0] }, ...prev]);
    }
    setShowInvModal(false);
  };

  const archiveInventory = async (id) => {
    if (!window.confirm('Archive this inventory entry? It will be removed from active stock tracking.')) return;
    try { await API.delete(`/im/inventory/${id}`); } catch {}
    setInventory(inventory.filter(i => i._id !== id));
    toast.success('Inventory entry archived.');
  };

  const syncThreshold = (id, newThreshold) => {
    const updated = inventory.map(i => {
      if (i._id !== id) return i;
      const badge = getStockBadge(i.quantity, Number(newThreshold));
      return { ...i, threshold: Number(newThreshold), status: badge.label };
    });
    setInventory(updated);
  };

  const filteredInventory = useMemo(() =>
    inventory.filter(i => {
      const matchText = !invSearch || i.medicineName?.toLowerCase().includes(invSearch.toLowerCase()) || i.sku?.toLowerCase().includes(invSearch.toLowerCase());
      const matchCat = !invCategory || i.category === invCategory;
      const matchStatus = !invStatus || i.status === invStatus || getStockBadge(i.quantity, i.threshold).label === invStatus;
      return matchText && matchCat && matchStatus;
    }), [inventory, invSearch, invCategory, invStatus]);

  const uniqueCategories = [...new Set(inventory.map(i => i.category).filter(Boolean))];

  // ═══════════════════════════════════════════════════════════
  // BATCH RECORDS CRUD
  // ═══════════════════════════════════════════════════════════
  const openBatchModal = (batch = null) => {
    setEditingBatch(batch?._id || null);
    setBatchForm(batch ? { batchNumber: batch.batchNumber, medicineName: batch.medicineName, quantity: batch.quantity, unitCost: batch.unitCost, supplier: batch.supplier, expiryDate: batch.expiryDate, receivedDate: batch.receivedDate } : EMPTY_BATCH);
    setShowBatchModal(true);
  };

  const saveBatch = async (e) => {
    e.preventDefault();
    const payload = { ...batchForm, quantity: Number(batchForm.quantity), unitCost: Number(batchForm.unitCost) };
    try {
      if (editingBatch) {
        await API.put(`/im/inventory/batch/${editingBatch}`, payload);
        setBatches(batches.map(b => b._id === editingBatch ? { ...b, ...payload } : b));
        toast.success('Batch record updated. Stock adjusted.');
      } else {
        const res = await API.post('/im/inventory/batch', payload);
        setBatches([res.data?.data || { ...payload, _id: Date.now().toString() }, ...batches]);
        toast.success('New batch registered. Inventory incremented.');
      }
    } catch {
      if (editingBatch) {
        setBatches(batches.map(b => b._id === editingBatch ? { ...b, ...payload } : b));
      } else {
        setBatches([{ ...payload, _id: Date.now().toString() }, ...batches]);
      }
      toast.success(editingBatch ? 'Batch updated (offline).' : 'Batch added (offline).');
    }
    setShowBatchModal(false);
  };

  const deleteBatch = async (id) => {
    if (!window.confirm('Remove this batch? Stock will be restored if delivery was confirmed.')) return;
    try { await API.delete(`/im/inventory/batch/${id}`); } catch {}
    setBatches(batches.filter(b => b._id !== id));
    toast.success('Batch removed and stock restored.');
  };

  const filteredBatches = useMemo(() =>
    batches.filter(b => !batchSearch || b.batchNumber?.toLowerCase().includes(batchSearch.toLowerCase()) || b.medicineName?.toLowerCase().includes(batchSearch.toLowerCase()) || b.supplier?.toLowerCase().includes(batchSearch.toLowerCase())),
    [batches, batchSearch]);

  // ═══════════════════════════════════════════════════════════
  // STOCK ALERTS CRUD
  // ═══════════════════════════════════════════════════════════
  const createManualAlert = (e) => {
    e.preventDefault();
    if (!alertForm.medicine.trim()) return toast.error('Medicine name required.');
    const type = Number(alertForm.current) <= 0 ? 'Out of Stock' : 'Low Stock';
    setStockAlerts([{ _id: Date.now().toString(), type, medicine: alertForm.medicine, current: Number(alertForm.current), threshold: Number(alertForm.threshold), status: 'Active', date: new Date().toISOString().split('T')[0] }, ...stockAlerts]);
    setAlertForm({ type: 'Low Stock', medicine: '', current: 0, threshold: 50 });
    setShowAlertForm(false);
    toast.success('Stock alert created.');
  };

  const toggleAlertStatus = (id) => {
    setStockAlerts(stockAlerts.map(a => a._id === id ? { ...a, status: a.status === 'Active' ? 'Resolved' : 'Active' } : a));
    toast.success('Alert status updated.');
  };

  const deleteAlert = (id) => {
    setStockAlerts(stockAlerts.filter(a => a._id !== id));
    toast.success('Alert cleared.');
  };

  const autoScanAlerts = async () => {
    try {
      toast.info('Scanning medicines for alerts…');
      const res = await fetch('http://localhost:5000/api/reports/alerts/scan?lowStock=50&expiryDays=30', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        // Also add results to local state for immediate display
        const newAlerts = (json.data || []).map(a => ({
          _id: a._id,
          type: a.type === 'Low Stock' ? (a.message?.includes('0 units') ? 'Out of Stock' : 'Low Stock') : a.type,
          medicine: a.message?.split(' has ')[0] || a.message?.split(' —')[0] || 'Unknown',
          current: 0,
          threshold: 50,
          status: 'Active',
          date: a.createdAt?.slice(0, 10) || new Date().toISOString().split('T')[0]
        }));
        setStockAlerts(prev => [...newAlerts, ...prev]);
        toast.success(`Scan complete! ${json.newAlerts} new alert(s) from ${json.scanned} medicines.`);
      } else {
        toast.error(json.error || 'Scan failed');
      }
    } catch (err) {
      toast.error('Scan request failed.');
    }
  };

  // ─── KPI STATS ─────────────────────────────────────────────
  const activeAlerts = stockAlerts.filter(a => a.status === 'Active').length;
  const outOfStock = inventory.filter(i => i.quantity <= 0).length;
  const lowStock = inventory.filter(i => i.quantity > 0 && i.quantity < i.threshold).length;
  const expiredBatches = batches.filter(b => b.expiryDate && new Date(b.expiryDate) < new Date()).length;

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Inventory Management</h2>

      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total SKUs', value: inventory.length, icon: <Package size={20} className="text-blue-600"/>, bg: 'bg-blue-50' },
          { label: 'Out of Stock', value: outOfStock, icon: <AlertCircle size={20} className="text-red-600"/>, bg: 'bg-red-50' },
          { label: 'Low Stock Items', value: lowStock, icon: <TrendingDown size={20} className="text-yellow-600"/>, bg: 'bg-yellow-50' },
          { label: 'Active Alerts', value: activeAlerts, icon: <ShieldAlert size={20} className="text-orange-600"/>, bg: 'bg-orange-50' },
        ].map((kpi, i) => (
          <div key={i} className={`card flex items-center gap-4 ${kpi.bg} border-none`}>
            <div className="p-3 bg-white rounded-xl shadow-sm">{kpi.icon}</div>
            <div>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{kpi.label}</p>
              <p className="text-2xl font-bold text-gray-800">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* TABS */}
      <div className="flex space-x-1 border-b border-gray-200">
        {[
          { id: 'master', icon: <Package size={17}/>, label: `Inventory Master (${inventory.length})` },
          { id: 'batches', icon: <Layers size={17}/>, label: `Batch Records (${batches.length})` },
          { id: 'alerts', icon: <ShieldAlert size={17}/>, label: `Stock Alerts (${activeAlerts} active)` },
          { id: 'expiry', icon: <CalendarX size={17}/>, label: `Expiry Tracker (${expiredBatches} expired)` },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === tab.id ? 'border-green-600 text-green-700 bg-green-50/50 rounded-t-lg' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ════════════════════════════════════════ */}
      {/* TAB 1: INVENTORY MASTER                 */}
      {/* ════════════════════════════════════════ */}
      {activeTab === 'master' && (
        <div className="space-y-4 fade-in">
          <div className="flex gap-3 items-center">
            <div className="flex flex-1 bg-white border border-gray-200 rounded-xl px-3 items-center focus-within:ring-2 focus-within:ring-green-500">
              <Search size={16} className="text-gray-400 mr-2"/>
              <input type="text" className="bg-transparent border-none outline-none py-2.5 w-full text-sm" placeholder="Search by name or SKU..." value={invSearch} onChange={e => setInvSearch(e.target.value)}/>
            </div>
            <select className="input-field py-2.5 text-sm w-40" value={invCategory} onChange={e => setInvCategory(e.target.value)}>
              <option value="">All Categories</option>
              {uniqueCategories.map(c => <option key={c}>{c}</option>)}
            </select>
            <select className="input-field py-2.5 text-sm w-40" value={invStatus} onChange={e => setInvStatus(e.target.value)}>
              <option value="">All Statuses</option>
              <option>In Stock</option>
              <option>Low Stock</option>
              <option>Out of Stock</option>
            </select>
            <button className="btn-primary flex items-center gap-2 shrink-0" onClick={() => openInvModal()}>
              <Plus size={16}/> Add Entry
            </button>
          </div>

          <div className="card p-0 overflow-hidden shadow-md">
            <table className="w-full text-left">
              <thead className="bg-green-50/50 border-b border-green-100 text-xs text-gray-500 uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-4">Medicine / SKU</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-center">Quantity</th>
                  <th className="p-4 text-center">Threshold</th>
                  <th className="p-4 text-right">Unit Cost</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredInventory.map(item => {
                  const badge = getStockBadge(item.quantity, item.threshold);
                  return (
                    <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4">
                        <p className="font-bold text-gray-800">{item.medicineName}</p>
                        <p className="text-[10px] font-mono text-gray-400">{item.sku || '—'}</p>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{item.category}</td>
                      <td className="p-4 text-center">
                        <span className={`text-xl font-bold ${item.quantity <= 0 ? 'text-red-600' : item.quantity < item.threshold ? 'text-yellow-600' : 'text-green-700'}`}>{item.quantity}</span>
                      </td>
                      <td className="p-4 text-center">
                        <input type="number" className="w-16 text-center text-sm border border-gray-200 rounded-lg py-1 focus:outline-none focus:ring-1 focus:ring-green-500"
                          value={item.threshold} onChange={e => syncThreshold(item._id, e.target.value)}/>
                      </td>
                      <td className="p-4 text-right font-medium text-gray-700">Rs.{Number(item.unitCost).toFixed(2)}</td>
                      <td className="p-4 text-center">
                        <span className={`px-2 py-1 rounded border text-xs font-bold ${badge.color}`}>{badge.label}</span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-1 justify-end">
                          <button onClick={() => openInvModal(item)} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"><Edit2 size={15}/></button>
                          <button onClick={() => archiveInventory(item._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Archive size={15}/></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredInventory.length === 0 && <tr><td colSpan="7" className="p-10 text-center text-gray-400">No inventory records match your query.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════ */}
      {/* TAB 2: BATCH RECORDS                    */}
      {/* ════════════════════════════════════════ */}
      {activeTab === 'batches' && (
        <div className="space-y-4 fade-in">
          <div className="flex gap-3 items-center">
            <div className="flex flex-1 bg-white border border-gray-200 rounded-xl px-3 items-center focus-within:ring-2 focus-within:ring-green-500">
              <Search size={16} className="text-gray-400 mr-2"/>
              <input type="text" className="bg-transparent border-none outline-none py-2.5 w-full text-sm" placeholder="Search by batch #, medicine, or supplier..." value={batchSearch} onChange={e => setBatchSearch(e.target.value)}/>
            </div>
            <button className="btn-primary flex items-center gap-2 shrink-0" onClick={() => openBatchModal()}>
              <Plus size={16}/> Add Batch
            </button>
          </div>

          <div className="card p-0 overflow-hidden shadow-md">
            <table className="w-full text-left">
              <thead className="bg-green-50/50 border-b border-green-100 text-xs text-gray-500 uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-4">Batch #</th>
                  <th className="p-4">Medicine</th>
                  <th className="p-4 text-center">Quantity</th>
                  <th className="p-4 text-right">Unit Cost</th>
                  <th className="p-4">Supplier</th>
                  <th className="p-4">Received</th>
                  <th className="p-4">Expiry</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredBatches.map(batch => {
                  const expiry = getExpiryInfo(batch.expiryDate);
                  return (
                    <tr key={batch._id} className="hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-mono text-xs font-bold text-green-700">{batch.batchNumber}</td>
                      <td className="p-4 font-bold text-gray-800 text-sm">{batch.medicineName}</td>
                      <td className="p-4 text-center font-bold text-gray-700">{batch.quantity}</td>
                      <td className="p-4 text-right text-gray-600">Rs.{Number(batch.unitCost).toFixed(2)}</td>
                      <td className="p-4 text-sm text-gray-600">{batch.supplier}</td>
                      <td className="p-4 text-xs text-gray-500">{batch.receivedDate ? new Date(batch.receivedDate).toLocaleDateString() : '—'}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${expiry.color}`}>{expiry.label}</span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-1 justify-end">
                          <button onClick={() => openBatchModal(batch)} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"><Edit2 size={15}/></button>
                          <button onClick={() => deleteBatch(batch._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={15}/></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredBatches.length === 0 && <tr><td colSpan="8" className="p-10 text-center text-gray-400">No batch records found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════ */}
      {/* TAB 3: STOCK ALERTS                     */}
      {/* ════════════════════════════════════════ */}
      {activeTab === 'alerts' && (
        <div className="space-y-4 fade-in">
          <div className="flex gap-3">
            <div className="flex-1 card py-4 bg-orange-50 border border-orange-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-orange-900 flex items-center gap-2"><ShieldAlert size={18}/> Stock Alert Engine</h3>
                <p className="text-orange-700 text-sm mt-0.5">Auto-scan and create alerts for low or missing stock.</p>
              </div>
              <button onClick={autoScanAlerts} className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-bold shadow-md flex items-center gap-2">
                <RefreshCw size={15}/> Auto-Scan Inventory
              </button>
            </div>
            <button className="btn-primary flex items-center gap-2 shrink-0 self-center px-5" onClick={() => setShowAlertForm(!showAlertForm)}>
              <Plus size={16}/> Manual Alert
            </button>
          </div>

          {showAlertForm && (
            <div className="card border-l-4 border-blue-500 fade-in">
              <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2"><Plus size={16} className="text-blue-600"/> Create Manual Stock Alert</h4>
              <form onSubmit={createManualAlert} className="grid grid-cols-4 gap-3 items-end">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Medicine Name *</label>
                  <input required type="text" className="input-field py-2 text-sm" placeholder="Medicine name" value={alertForm.medicine} onChange={e => setAlertForm({...alertForm, medicine: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Current Qty</label>
                  <input type="number" min="0" className="input-field py-2 text-sm" value={alertForm.current} onChange={e => setAlertForm({...alertForm, current: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Threshold</label>
                  <input type="number" min="1" className="input-field py-2 text-sm" value={alertForm.threshold} onChange={e => setAlertForm({...alertForm, threshold: e.target.value})}/>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary py-2 px-4">Create</button>
                  <button type="button" onClick={() => setShowAlertForm(false)} className="btn-secondary py-2 px-3"><X size={15}/></button>
                </div>
              </form>
            </div>
          )}

          <div className="card p-0 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100 text-xs text-gray-500 uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Alert Type</th>
                  <th className="p-4">Medicine</th>
                  <th className="p-4 text-center">Current / Threshold</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stockAlerts.map(a => (
                  <tr key={a._id} className={`hover:bg-gray-50 transition-colors ${a.status === 'Resolved' ? 'opacity-55' : ''}`}>
                    <td className="p-4 text-xs text-gray-500">{a.date}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded border text-xs font-bold ${a.type === 'Out of Stock' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-yellow-100 text-yellow-700 border-yellow-200'}`}>
                        {a.type}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-gray-800 text-sm">{a.medicine}</td>
                    <td className="p-4 text-center text-sm">
                      <span className={`font-bold ${a.current <= 0 ? 'text-red-600' : 'text-yellow-600'}`}>{a.current}</span>
                      <span className="text-gray-400"> / {a.threshold}</span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${a.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{a.status}</span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => toggleAlertStatus(a._id)} className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-bold border transition-colors ${a.status === 'Resolved' ? 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50' : 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'}`}>
                          {a.status === 'Resolved' ? <RefreshCw size={12}/> : <CheckCircle size={12}/>}
                          {a.status === 'Resolved' ? 'Reopen' : 'Resolve'}
                        </button>
                        <button onClick={() => deleteAlert(a._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {stockAlerts.length === 0 && (
                  <tr><td colSpan="6" className="p-10 text-center text-gray-400">
                    <CheckCircle className="mx-auto mb-3 opacity-40" size={36}/>
                    All clear! No stock alerts at this time.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════ */}
      {/* TAB 4: EXPIRY TRACKER                   */}
      {/* ════════════════════════════════════════ */}
      {activeTab === 'expiry' && (
        <div className="space-y-4 fade-in">
          <div className="grid grid-cols-4 gap-4 mb-2">
            {[
              { label: 'Expired', count: batches.filter(b => getExpiryInfo(b.expiryDate).days !== null && getExpiryInfo(b.expiryDate).days < 0).length, color: 'bg-red-100 text-red-700' },
              { label: 'Critical (≤30d)', count: batches.filter(b => { const d = getExpiryInfo(b.expiryDate).days; return d !== null && d >= 0 && d <= 30; }).length, color: 'bg-orange-100 text-orange-700' },
              { label: 'Expiring (≤90d)', count: batches.filter(b => { const d = getExpiryInfo(b.expiryDate).days; return d !== null && d > 30 && d <= 90; }).length, color: 'bg-yellow-100 text-yellow-700' },
              { label: 'Good (>90d)', count: batches.filter(b => { const d = getExpiryInfo(b.expiryDate).days; return d !== null && d > 90; }).length, color: 'bg-green-100 text-green-700' },
            ].map((card, i) => (
              <div key={i} className={`card text-center border-none ${card.color}`}>
                <p className="text-3xl font-black">{card.count}</p>
                <p className="text-xs font-bold uppercase tracking-wider mt-1">{card.label}</p>
              </div>
            ))}
          </div>

          <div className="card p-0 overflow-hidden shadow-md">
            <table className="w-full text-left">
              <thead className="bg-green-50/50 border-b border-green-100 text-xs text-gray-500 uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-4">Batch #</th>
                  <th className="p-4">Medicine</th>
                  <th className="p-4">Supplier</th>
                  <th className="p-4 text-center">Qty Remaining</th>
                  <th className="p-4">Expiry Date</th>
                  <th className="p-4 text-center">Expiry Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[...batches]
                  .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))
                  .map(batch => {
                    const expiry = getExpiryInfo(batch.expiryDate);
                    const isExpired = expiry.days !== null && expiry.days < 0;
                    return (
                      <tr key={batch._id} className={`hover:bg-gray-50 transition-colors ${isExpired ? 'opacity-60 bg-red-50/30' : ''}`}>
                        <td className="p-4 font-mono text-xs font-bold text-green-700">{batch.batchNumber}</td>
                        <td className="p-4 font-bold text-gray-800 text-sm">{batch.medicineName}</td>
                        <td className="p-4 text-sm text-gray-500">{batch.supplier}</td>
                        <td className="p-4 text-center font-bold text-gray-700">{batch.quantity}</td>
                        <td className="p-4 text-sm text-gray-600">{batch.expiryDate ? new Date(batch.expiryDate).toLocaleDateString() : '—'}</td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${expiry.color}`}>{expiry.label}</span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex gap-1 justify-end">
                            <button onClick={() => openBatchModal(batch)} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded" title="Edit batch expiry"><Edit2 size={14}/></button>
                            {isExpired && (
                              <button onClick={() => deleteBatch(batch._id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded" title="Remove expired batch"><Trash2 size={14}/></button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════ */}
      {/* INVENTORY MASTER MODAL                  */}
      {/* ════════════════════════════════════════ */}
      {showInvModal && (
        <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-5 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Package className="text-green-600" size={20}/>
                {editingInv ? 'Update Inventory Entry' : 'New Inventory Entry'}
              </h3>
              <button onClick={() => setShowInvModal(false)} className="text-gray-400 hover:text-red-500"><X size={20}/></button>
            </div>
            <form onSubmit={saveInventory} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Medicine Name *</label>
                  <input required className="input-field" value={invForm.medicineName} onChange={e => setInvForm({...invForm, medicineName: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">SKU Code</label>
                  <input className="input-field uppercase font-mono" value={invForm.sku} onChange={e => setInvForm({...invForm, sku: e.target.value})} placeholder="e.g. AMX-500"/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Category</label>
                  <input className="input-field" value={invForm.category} onChange={e => setInvForm({...invForm, category: e.target.value})} placeholder="e.g. Antibiotic"/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Current Quantity</label>
                  <input type="number" min="0" className="input-field" value={invForm.quantity} onChange={e => setInvForm({...invForm, quantity: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Alert Threshold</label>
                  <input type="number" min="1" className="input-field" value={invForm.threshold} onChange={e => setInvForm({...invForm, threshold: e.target.value})}/>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Unit Cost (Rs.)</label>
                  <input type="number" min="0" step="0.01" className="input-field" value={invForm.unitCost} onChange={e => setInvForm({...invForm, unitCost: e.target.value})}/>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowInvModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">{editingInv ? 'Save Changes' : 'Create Entry'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════ */}
      {/* BATCH MODAL                              */}
      {/* ════════════════════════════════════════ */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-5 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Layers className="text-green-600" size={20}/>
                {editingBatch ? 'Edit Batch Record' : 'Register New Batch'}
              </h3>
              <button onClick={() => setShowBatchModal(false)} className="text-gray-400 hover:text-red-500"><X size={20}/></button>
            </div>
            <form onSubmit={saveBatch} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Batch Number *</label>
                  <input required className="input-field uppercase font-mono" value={batchForm.batchNumber} onChange={e => setBatchForm({...batchForm, batchNumber: e.target.value})} placeholder="e.g. AMX-001"/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Medicine Name *</label>
                  <input required className="input-field" value={batchForm.medicineName} onChange={e => setBatchForm({...batchForm, medicineName: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Quantity</label>
                  <input type="number" min="0" className="input-field" value={batchForm.quantity} onChange={e => setBatchForm({...batchForm, quantity: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Unit Cost (Rs.)</label>
                  <input type="number" min="0" step="0.01" className="input-field" value={batchForm.unitCost} onChange={e => setBatchForm({...batchForm, unitCost: e.target.value})}/>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Supplier</label>
                  <input className="input-field" value={batchForm.supplier} onChange={e => setBatchForm({...batchForm, supplier: e.target.value})} placeholder="Supplier name"/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Received Date</label>
                  <input type="date" className="input-field" value={batchForm.receivedDate} onChange={e => setBatchForm({...batchForm, receivedDate: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Expiry Date</label>
                  <input type="date" className="input-field" value={batchForm.expiryDate} onChange={e => setBatchForm({...batchForm, expiryDate: e.target.value})}/>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowBatchModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">{editingBatch ? 'Save Changes' : 'Register Batch'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
