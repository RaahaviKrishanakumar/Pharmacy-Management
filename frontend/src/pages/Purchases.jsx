import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Truck, PackagePlus, Building2, Search, Plus, Edit2, Trash2,
  X, CheckCircle, Clock, AlertCircle, Package, DollarSign,
  RefreshCw, Eye, ChevronDown, ChevronUp, ShieldCheck
} from 'lucide-react';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });
const genPoId = () => `PO-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 99)}`;

// ─── DEMO DATA ───────────────────────────────────────────────────────────────
const DEMO_SUPPLIERS = [
  { _id: 'sup1', name: 'MediCorp Global', contact: '9800001111', email: 'orders@medicorp.com', street: '12 Pharma Lane', city: 'Mumbai', postalCode: '400001', status: 'Active', totalOrders: 14, totalSpent: 52000 },
  { _id: 'sup2', name: 'Pharma Plus Inc', contact: '9800002222', email: 'supply@pharmaplus.com', street: '45 Health Blvd', city: 'Delhi', postalCode: '110001', status: 'Active', totalOrders: 9, totalSpent: 31500 },
  { _id: 'sup3', name: 'Local Distributors LLC', contact: '9800003333', email: 'info@localdist.com', street: '7 Market Street', city: 'Chennai', postalCode: '600001', status: 'Inactive', totalOrders: 3, totalSpent: 8200 },
];

const DEMO_PURCHASES = [
  {
    _id: 'po1', poId: 'PO-M8A1-47', supplierId: 'sup1', supplierName: 'MediCorp Global',
    orderDate: new Date(Date.now() - 86400000 * 3).toISOString(),
    deliveryStatus: 'Delivered',
    items: [
      { name: 'Amoxicillin 500mg', quantity: 200, price: 8.00, total: 1600 },
      { name: 'Ibuprofen 200mg', quantity: 150, price: 3.50, total: 525 },
    ],
    grandTotal: 2125, notes: 'Urgent reorder',
  },
  {
    _id: 'po2', poId: 'PO-N2B3-12', supplierId: 'sup2', supplierName: 'Pharma Plus Inc',
    orderDate: new Date(Date.now() - 86400000 * 1).toISOString(),
    deliveryStatus: 'Pending',
    items: [
      { name: 'Cetirizine 10mg', quantity: 100, price: 5.20, total: 520 },
    ],
    grandTotal: 520, notes: '',
  },
  {
    _id: 'po3', poId: 'PO-P9C0-88', supplierId: 'sup1', supplierName: 'MediCorp Global',
    orderDate: new Date(Date.now() - 86400000 * 10).toISOString(),
    deliveryStatus: 'Cancelled',
    items: [
      { name: 'Vitamin C 1000mg', quantity: 300, price: 2.00, total: 600 },
    ],
    grandTotal: 600, notes: 'Cancelled due to quality issue',
  },
];

const EMPTY_FORM = { supplierId: '', supplierName: '', orderDate: new Date().toISOString().split('T')[0], deliveryStatus: 'Pending', notes: '' };
const EMPTY_ITEM = { name: '', quantity: 1, price: 0 };
const EMPTY_SUP = { name: '', contact: '', email: '', street: '', city: '', postalCode: '' };

export default function Purchases() {
  const [activeTab, setActiveTab] = useState('purchases'); // purchases | suppliers

  // — Supplier State —
  const [suppliers, setSuppliers] = useState(DEMO_SUPPLIERS);
  const [supSearch, setSupSearch] = useState('');
  const [showSupModal, setShowSupModal] = useState(false);
  const [editingSup, setEditingSup] = useState(null);
  const [supForm, setSupForm] = useState(EMPTY_SUP);

  // — Purchase State —
  const [purchases, setPurchases] = useState(DEMO_PURCHASES);
  const [poSearch, setPoSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showPoModal, setShowPoModal] = useState(false);
  const [editingPo, setEditingPo] = useState(null);
  const [poForm, setPoForm] = useState(EMPTY_FORM);
  const [poItems, setPoItems] = useState([{ ...EMPTY_ITEM }]);
  const [expandedPo, setExpandedPo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [supRes, poRes] = await Promise.all([API.get('/suppliers'), API.get('/purchases')]);
      if (Array.isArray(supRes.data) && supRes.data.length) setSuppliers(supRes.data);
      if (Array.isArray(poRes.data) && poRes.data.length) setPurchases(poRes.data);
    } catch { /* Use demo fallback silently */ }
  };

  // ═══════════════════════════════════════
  // SUPPLIER CRUD
  // ═══════════════════════════════════════
  const openSupplierModal = (sup = null) => {
    setEditingSup(sup ? sup._id : null);
    setSupForm(sup ? { name: sup.name, contact: sup.contact, email: sup.email, street: sup.street, city: sup.city, postalCode: sup.postalCode } : EMPTY_SUP);
    setShowSupModal(true);
  };

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    if (!supForm.name.trim()) return toast.error('Supplier name is required.');
    try {
      if (editingSup) {
        await API.put(`/suppliers/${editingSup}`, supForm);
        setSuppliers(suppliers.map(s => s._id === editingSup ? { ...s, ...supForm } : s));
        toast.success('Supplier updated successfully.');
      } else {
        const res = await API.post('/suppliers', supForm);
        setSuppliers([...suppliers, res.data.data || { ...supForm, _id: Date.now().toString(), status: 'Active', totalOrders: 0, totalSpent: 0 }]);
        toast.success('New supplier registered.');
      }
    } catch {
      if (editingSup) {
        setSuppliers(suppliers.map(s => s._id === editingSup ? { ...s, ...supForm } : s));
      } else {
        setSuppliers([...suppliers, { ...supForm, _id: Date.now().toString(), status: 'Active', totalOrders: 0, totalSpent: 0 }]);
      }
      toast.success(editingSup ? 'Supplier updated (offline).' : 'Supplier added (offline).');
    }
    setShowSupModal(false);
  };

  const deleteSupplier = async (id) => {
    if (!window.confirm('Remove this supplier? Their purchase history will be retained.')) return;
    try { await API.delete(`/suppliers/${id}`); } catch { }
    setSuppliers(suppliers.filter(s => s._id !== id));
    toast.success('Supplier removed from directory.');
  };

  const filteredSuppliers = useMemo(() =>
    suppliers.filter(s =>
      !supSearch ||
      s.name?.toLowerCase().includes(supSearch.toLowerCase()) ||
      s.contact?.includes(supSearch) ||
      s.email?.toLowerCase().includes(supSearch.toLowerCase())
    ), [suppliers, supSearch]);

  // ═══════════════════════════════════════
  // PURCHASE ORDER CRUD
  // ═══════════════════════════════════════
  const openPoModal = (po = null) => {
    setEditingPo(po ? po._id : null);
    if (po) {
      setPoForm({ supplierId: po.supplierId, supplierName: po.supplierName, orderDate: po.orderDate.split('T')[0], deliveryStatus: po.deliveryStatus, notes: po.notes || '' });
      setPoItems(po.items.map(i => ({ ...i })));
    } else {
      setPoForm(EMPTY_FORM);
      setPoItems([{ ...EMPTY_ITEM }]);
    }
    setShowPoModal(true);
  };

  const addPoItem = () => setPoItems([...poItems, { ...EMPTY_ITEM }]);
  const removePoItem = (idx) => setPoItems(poItems.filter((_, i) => i !== idx));
  const updatePoItem = (idx, field, val) => {
    const updated = poItems.map((item, i) => {
      if (i !== idx) return item;
      const newItem = { ...item, [field]: field === 'name' ? val : Number(val) };
      newItem.total = newItem.quantity * newItem.price;
      return newItem;
    });
    setPoItems(updated);
  };

  const poGrandTotal = poItems.reduce((a, c) => a + (c.quantity * c.price), 0);

  const handleSavePo = async (e) => {
    e.preventDefault();
    if (!poForm.supplierId && !poForm.supplierName) return toast.error('Please select a supplier.');
    if (poItems.some(i => !i.name.trim())) return toast.error('All items must have a medicine name.');
    setLoading(true);

    const supName = poForm.supplierName || suppliers.find(s => s._id === poForm.supplierId)?.name || 'Unknown';
    const payload = { ...poForm, supplierName: supName, items: poItems.map(i => ({ ...i, total: i.quantity * i.price })), grandTotal: poGrandTotal, poId: editingPo ? undefined : genPoId() };

    try {
      if (editingPo) {
        await API.put(`/purchases/${editingPo}`, payload);
        setPurchases(purchases.map(p => p._id === editingPo ? { ...p, ...payload, _id: editingPo } : p));
        toast.success('Purchase order updated. Inventory adjusted.');
      } else {
        const res = await API.post('/purchases', payload);
        setPurchases([res.data.data || { ...payload, _id: Date.now().toString() }, ...purchases]);
        toast.success(`Purchase Order ${payload.poId} created! Stock incremented.`);
      }
    } catch {
      if (editingPo) {
        setPurchases(purchases.map(p => p._id === editingPo ? { ...p, ...payload, _id: editingPo } : p));
        toast.success('Purchase order updated (offline).');
      } else {
        setPurchases([{ ...payload, _id: Date.now().toString() }, ...purchases]);
        toast.success(`PO saved offline. Stock would be incremented on sync.`);
      }
    } finally {
      setShowPoModal(false);
      setLoading(false);
    }
  };

  const updatePoStatus = async (id, newStatus) => {
    try { await API.put(`/purchases/${id}`, { deliveryStatus: newStatus }); } catch { }
    setPurchases(purchases.map(p => p._id === id ? { ...p, deliveryStatus: newStatus } : p));
    toast.success(`Delivery status updated to "${newStatus}".`);
  };

  const deletePo = async (id) => {
    if (!window.confirm('Delete this purchase order? Stock linked to delivered items will be restored.')) return;
    try { await API.delete(`/purchases/${id}`); } catch { }
    setPurchases(purchases.filter(p => p._id !== id));
    toast.success('Purchase order deleted. Inventory restored.');
  };

  const filteredPurchases = useMemo(() =>
    purchases.filter(p => {
      const matchText = !poSearch || p.poId?.toLowerCase().includes(poSearch.toLowerCase()) || p.supplierName?.toLowerCase().includes(poSearch.toLowerCase());
      const matchStatus = statusFilter === 'All' || p.deliveryStatus === statusFilter;
      return matchText && matchStatus;
    }), [purchases, poSearch, statusFilter]);

  // ─── STATS ───────────────────────────────────────────────────────────────
  const totalPurchaseVal = purchases.filter(p => p.deliveryStatus === 'Delivered').reduce((a, p) => a + p.grandTotal, 0);
  const pendingCount = purchases.filter(p => p.deliveryStatus === 'Pending').length;

  const getStatusStyle = (s) => {
    if (s === 'Delivered') return 'bg-green-100 text-green-700 border-green-200';
    if (s === 'Pending') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    if (s === 'Cancelled') return 'bg-red-100 text-red-700 border-red-200';
    return 'bg-blue-100 text-blue-700 border-blue-200';
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Supplier & Purchase Management</h2>

      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Purchased', value: `Rs.${totalPurchaseVal.toLocaleString()}`, icon: <DollarSign size={20} className="text-green-600"/>, bg: 'bg-green-50' },
          { label: 'Active Suppliers', value: suppliers.filter(s => s.status !== 'Inactive').length, icon: <Building2 size={20} className="text-blue-600"/>, bg: 'bg-blue-50' },
          { label: 'Pending Orders', value: pendingCount, icon: <Clock size={20} className="text-yellow-600"/>, bg: 'bg-yellow-50' },
          { label: 'Total PO Records', value: purchases.length, icon: <Truck size={20} className="text-indigo-600"/>, bg: 'bg-indigo-50' },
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
          { id: 'purchases', icon: <Truck size={18}/>, label: `Purchase Orders (${purchases.length})` },
          { id: 'suppliers', icon: <Building2 size={18}/>, label: `Supplier Directory (${suppliers.length})` },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === tab.id ? 'border-green-600 text-green-700 bg-green-50/50 rounded-t-lg' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ═══════════════════════════════════════ */}
      {/* TAB 1: PURCHASE ORDERS */}
      {/* ═══════════════════════════════════════ */}
      {activeTab === 'purchases' && (
        <div className="space-y-4 fade-in">
          <div className="flex gap-4 items-center">
            <div className="flex flex-1 bg-white border border-gray-200 rounded-xl px-3 items-center focus-within:ring-2 focus-within:ring-green-500">
              <Search size={16} className="text-gray-400 mr-2"/>
              <input type="text" className="bg-transparent border-none outline-none py-2.5 w-full text-sm" placeholder="Search by PO ID or Supplier Name..." value={poSearch} onChange={e => setPoSearch(e.target.value)}/>
            </div>
            <select className="input-field py-2.5 w-44 text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <button className="btn-primary flex items-center gap-2 shrink-0" onClick={() => openPoModal()}>
              <Plus size={16}/> New Purchase Order
            </button>
          </div>

          <div className="card p-0 overflow-hidden shadow-md">
            <table className="w-full text-left">
              <thead className="bg-green-50/50 border-b border-green-100 text-xs text-gray-500 uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-4 w-8"></th>
                  <th className="p-4">PO ID</th>
                  <th className="p-4">Supplier</th>
                  <th className="p-4">Order Date</th>
                  <th className="p-4 text-center">Items</th>
                  <th className="p-4 text-right">Grand Total</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPurchases.map(po => (
                  <React.Fragment key={po._id}>
                    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="p-4 text-center">
                        <button onClick={() => setExpandedPo(expandedPo === po._id ? null : po._id)}
                          className="text-gray-400 hover:text-green-600 transition-colors">
                          {expandedPo === po._id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                        </button>
                      </td>
                      <td className="p-4 font-mono text-xs font-bold text-green-700">{po.poId}</td>
                      <td className="p-4">
                        <p className="font-bold text-gray-800 text-sm">{po.supplierName}</p>
                      </td>
                      <td className="p-4 text-xs text-gray-500">{new Date(po.orderDate).toLocaleDateString()}</td>
                      <td className="p-4 text-center text-sm">{po.items?.length}</td>
                      <td className="p-4 text-right font-bold text-gray-800">Rs.{Number(po.grandTotal).toLocaleString()}</td>
                      <td className="p-4 text-center">
                        <select
                          className={`text-xs font-bold px-2 py-1 rounded border cursor-pointer focus:outline-none ${getStatusStyle(po.deliveryStatus)}`}
                          value={po.deliveryStatus}
                          onChange={e => updatePoStatus(po._id, e.target.value)}>
                          <option value="Pending">Pending</option>
                          <option value="In Transit">In Transit</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-1 justify-end">
                          <button title="Edit PO" onClick={() => openPoModal(po)} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"><Edit2 size={15}/></button>
                          <button title="Delete PO" onClick={() => deletePo(po._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={15}/></button>
                        </div>
                      </td>
                    </tr>
                    {/* Expanded Items Row */}
                    {expandedPo === po._id && (
                      <tr className="bg-green-50/30">
                        <td colSpan="8" className="px-8 pb-4 pt-2">
                          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Order Line Items</div>
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="text-xs text-gray-400 border-b">
                                <th className="pb-2 text-left font-semibold">Medicine</th>
                                <th className="pb-2 text-center font-semibold">Quantity</th>
                                <th className="pb-2 text-right font-semibold">Unit Cost</th>
                                <th className="pb-2 text-right font-semibold">Line Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {po.items?.map((item, i) => (
                                <tr key={i} className="border-b border-dashed border-green-100">
                                  <td className="py-2 font-medium text-gray-700">{item.name}</td>
                                  <td className="py-2 text-center text-green-700 font-bold">{item.quantity}</td>
                                  <td className="py-2 text-right text-gray-500">Rs.{Number(item.price).toFixed(2)}</td>
                                  <td className="py-2 text-right font-bold text-gray-800">Rs.{Number(item.total ?? item.quantity * item.price).toFixed(2)}</td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot>
                              <tr>
                                <td colSpan="3" className="pt-2 text-right font-bold text-gray-600">Grand Total:</td>
                                <td className="pt-2 text-right font-bold text-green-700 text-base">Rs.{Number(po.grandTotal).toFixed(2)}</td>
                              </tr>
                            </tfoot>
                          </table>
                          {po.notes && <p className="mt-2 text-xs text-gray-500 italic bg-white border border-dashed rounded p-2">📋 {po.notes}</p>}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
                {filteredPurchases.length === 0 && (
                  <tr><td colSpan="8" className="p-10 text-center text-gray-400">No purchase orders match your query.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════ */}
      {/* TAB 2: SUPPLIER DIRECTORY */}
      {/* ═══════════════════════════════════════ */}
      {activeTab === 'suppliers' && (
        <div className="space-y-4 fade-in">
          <div className="flex gap-4 items-center">
            <div className="flex flex-1 bg-white border border-gray-200 rounded-xl px-3 items-center focus-within:ring-2 focus-within:ring-green-500">
              <Search size={16} className="text-gray-400 mr-2"/>
              <input type="text" className="bg-transparent border-none outline-none py-2.5 w-full text-sm" placeholder="Search by name, phone, or email..." value={supSearch} onChange={e => setSupSearch(e.target.value)}/>
            </div>
            <button className="btn-primary flex items-center gap-2 shrink-0" onClick={() => openSupplierModal()}>
              <Plus size={16}/> Add Supplier
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredSuppliers.map(sup => (
              <div key={sup._id} className={`card flex items-center justify-between hover:border-green-200 transition-all border-l-4 ${sup.status === 'Inactive' ? 'border-l-gray-300 opacity-70' : 'border-l-green-500'}`}>
                <div className="flex items-center gap-5">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black ${sup.status === 'Inactive' ? 'bg-gray-100 text-gray-400' : 'bg-green-100 text-green-700'}`}>
                    {sup.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-800 text-lg">{sup.name}</h3>
                      {sup.status === 'Active' && <ShieldCheck size={16} className="text-green-500"/>}
                    </div>
                    <p className="text-sm text-gray-500">📞 {sup.contact} &nbsp;|&nbsp; ✉️ {sup.email}</p>
                    <p className="text-xs text-gray-400 mt-1">📍 {sup.street}, {sup.city} — {sup.postalCode}</p>
                  </div>
                </div>
                <div className="flex items-center gap-8">
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Orders</p>
                    <p className="text-2xl font-bold text-gray-700">{sup.totalOrders}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Total Spent</p>
                    <p className="text-2xl font-bold text-green-600">Rs.{Number(sup.totalSpent).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2 pl-4 border-l border-gray-100">
                    <button onClick={() => openSupplierModal(sup)} className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg"><Edit2 size={18}/></button>
                    <button onClick={() => deleteSupplier(sup._id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={18}/></button>
                  </div>
                </div>
              </div>
            ))}
            {filteredSuppliers.length === 0 && (
              <div className="card text-center p-12 text-gray-400 border-dashed border-2 bg-transparent shadow-none">
                <Building2 size={48} className="mx-auto mb-4 opacity-40"/>
                <p>No suppliers found. Add your first supplier to get started.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════ */}
      {/* PURCHASE ORDER MODAL (CREATE / EDIT) */}
      {/* ═══════════════════════════════════════ */}
      {showPoModal && (
        <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b flex justify-between items-center bg-gray-50 shrink-0">
              <h3 className="font-bold text-xl flex items-center gap-2">
                {editingPo ? <Edit2 className="text-green-600" size={20}/> : <PackagePlus className="text-green-600" size={20}/>}
                {editingPo ? 'Edit Purchase Order' : 'Create New Purchase Order'}
              </h3>
              <button onClick={() => setShowPoModal(false)} className="text-gray-400 hover:text-red-500"><X size={22}/></button>
            </div>

            <form onSubmit={handleSavePo} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-5 space-y-4 overflow-y-auto flex-1">

                {/* Order Header */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Supplier *</label>
                    <select className="input-field" value={poForm.supplierId}
                      onChange={e => {
                        const sup = suppliers.find(s => s._id === e.target.value);
                        setPoForm({...poForm, supplierId: e.target.value, supplierName: sup?.name || ''});
                      }}>
                      <option value="">-- Select Supplier --</option>
                      {suppliers.filter(s => s.status !== 'Inactive').map(s => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Order Date</label>
                    <input type="date" className="input-field" value={poForm.orderDate} onChange={e => setPoForm({...poForm, orderDate: e.target.value})}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Delivery Status</label>
                    <select className="input-field" value={poForm.deliveryStatus} onChange={e => setPoForm({...poForm, deliveryStatus: e.target.value})}>
                      <option>Pending</option>
                      <option>In Transit</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Notes</label>
                    <input type="text" className="input-field" placeholder="Optional notes..." value={poForm.notes} onChange={e => setPoForm({...poForm, notes: e.target.value})}/>
                  </div>
                </div>

                {/* Line Items */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-xs font-bold text-gray-600 uppercase tracking-wider">Purchase Items</label>
                    <button type="button" onClick={addPoItem} className="text-xs text-green-600 font-bold hover:underline flex items-center gap-1"><Plus size={13}/> Add Line Item</button>
                  </div>
                  <div className="space-y-2">
                    {poItems.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-gray-50 p-2 rounded-lg">
                        <div className="col-span-5">
                          <input type="text" className="input-field py-1.5 text-sm" placeholder="Medicine name" value={item.name} onChange={e => updatePoItem(idx, 'name', e.target.value)}/>
                        </div>
                        <div className="col-span-2">
                          <input type="number" min="1" className="input-field py-1.5 text-sm text-center" placeholder="Qty" value={item.quantity} onChange={e => updatePoItem(idx, 'quantity', e.target.value)}/>
                        </div>
                        <div className="col-span-3">
                          <div className="relative">
                            <span className="absolute left-2 top-2 text-gray-400 text-xs">Rs.</span>
                            <input type="number" min="0" step="0.01" className="input-field py-1.5 text-sm pl-5" placeholder="Unit price" value={item.price} onChange={e => updatePoItem(idx, 'price', e.target.value)}/>
                          </div>
                        </div>
                        <div className="col-span-1 text-right text-xs font-bold text-green-700">Rs.{(item.quantity * item.price).toFixed(2)}</div>
                        <div className="col-span-1 text-center">
                          {poItems.length > 1 && (
                            <button type="button" onClick={() => removePoItem(idx)} className="text-red-400 hover:text-red-600"><X size={15}/></button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end mt-3 pt-3 border-t border-dashed">
                    <p className="text-base font-bold text-green-700">Grand Total: Rs.{poGrandTotal.toFixed(2)}</p>
                  </div>
                </div>

              </div>
              <div className="p-4 border-t bg-gray-50 flex justify-end gap-3 shrink-0">
                <button type="button" onClick={() => setShowPoModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary flex items-center gap-2" disabled={loading}>
                  {loading ? <RefreshCw size={16} className="animate-spin"/> : <PackagePlus size={16}/>}
                  {editingPo ? 'Save Changes' : 'Create PO & Increment Stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════ */}
      {/* SUPPLIER MODAL (CREATE / EDIT) */}
      {/* ═══════════════════════════════════════ */}
      {showSupModal && (
        <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-5 border-b bg-gray-50 flex justify-between items-center">
              <h3 className="font-bold text-xl flex items-center gap-2">
                <Building2 className="text-green-600" size={20}/>
                {editingSup ? 'Update Supplier Details' : 'Register New Supplier'}
              </h3>
              <button onClick={() => setShowSupModal(false)} className="text-gray-400 hover:text-red-500"><X size={22}/></button>
            </div>
            <form onSubmit={handleSaveSupplier} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Company / Supplier Name *</label>
                <input required type="text" className="input-field" placeholder="e.g. MediCorp Global" value={supForm.name} onChange={e => setSupForm({...supForm, name: e.target.value})}/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Contact Number</label>
                  <input type="tel" className="input-field" placeholder="e.g. 9876543210" value={supForm.contact} onChange={e => setSupForm({...supForm, contact: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Email Address</label>
                  <input type="email" className="input-field" placeholder="orders@supplier.com" value={supForm.email} onChange={e => setSupForm({...supForm, email: e.target.value})}/>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Street Address</label>
                <input type="text" className="input-field" placeholder="Street name and number" value={supForm.street} onChange={e => setSupForm({...supForm, street: e.target.value})}/>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">City</label>
                  <input type="text" className="input-field" placeholder="City" value={supForm.city} onChange={e => setSupForm({...supForm, city: e.target.value})}/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Postal Code</label>
                  <input type="text" className="input-field" placeholder="e.g. 400001" value={supForm.postalCode} onChange={e => setSupForm({...supForm, postalCode: e.target.value})}/>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowSupModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">{editingSup ? 'Save Changes' : 'Register Supplier'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
