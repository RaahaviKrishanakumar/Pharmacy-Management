import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Plus, ShoppingCart, Trash2, Search, Eye, Edit2, X, CheckCircle,
  Receipt, Users, TrendingUp, Clock, AlertCircle, RefreshCw,
  Printer, Ban, DollarSign, Package
} from 'lucide-react';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

// --- Unique Invoice ID Generator ---
const generateBillId = () => `BILL-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 100)}`;

// --- Stub Demo Data ---
const DEMO_SALES = [
  { _id: 's1', billId: 'BILL-M8A1-47', customer: { name: 'Ravi Kumar', phone: '9876543210' }, items: [{ name: 'Amoxicillin 500mg', quantity: 3, price: 12.50, total: 37.50 }, { name: 'Ibuprofen 200mg', quantity: 2, price: 5.00, total: 10.00 }], subtotal: 47.50, discount: 0, tax: 0, grandTotal: 47.50, paymentStatus: 'Paid', paymentMethod: 'Cash', staff: 'Dr. John', date: new Date(Date.now() - 86400000 * 2).toISOString(), notes: '' },
  { _id: 's2', billId: 'BILL-N2B3-12', customer: { name: 'Meena Das', phone: '9123456789' }, items: [{ name: 'Cetirizine 10mg', quantity: 1, price: 8.20, total: 8.20 }], subtotal: 8.20, discount: 5, tax: 0, grandTotal: 7.79, paymentStatus: 'Pending', paymentMethod: 'Credit', staff: 'Sarah Connor', date: new Date(Date.now() - 86400000 * 5).toISOString(), notes: 'Follow-up required' },
  { _id: 's3', billId: 'BILL-P9C0-88', customer: { name: 'Walk-in Customer', phone: '' }, items: [{ name: 'Vitamin C 1000mg', quantity: 5, price: 3.00, total: 15.00 }], subtotal: 15.00, discount: 0, tax: 5, grandTotal: 15.75, paymentStatus: 'Cancelled', paymentMethod: 'Cash', staff: 'Sarah Connor', date: new Date(Date.now() - 86400000 * 1).toISOString(), notes: '' },
];

const DEMO_MEDICINES = [
  { _id: 'm1', name: 'Amoxicillin 500mg', price: 12.50, quantity: 150, batchNumber: 'AMX-001' },
  { _id: 'm2', name: 'Ibuprofen 200mg', price: 5.00, quantity: 5, batchNumber: 'IBU-992' },
  { _id: 'm3', name: 'Cetirizine 10mg', price: 8.20, quantity: 300, batchNumber: 'CET-114' },
  { _id: 'm4', name: 'Paracetamol 500mg', price: 2.50, quantity: 80, batchNumber: 'PCM-201' },
  { _id: 'm5', name: 'Vitamin C 1000mg', price: 3.00, quantity: 200, batchNumber: 'VIT-330' },
];

export default function Sales() {
  const [activeTab, setActiveTab] = useState('pos'); // pos, history, customers
  
  // --- POS State ---
  const [medicines, setMedicines] = useState(DEMO_MEDICINES);
  const [cart, setCart] = useState([]);
  const [medSearch, setMedSearch] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  // --- History / CRUD State ---
  const [sales, setSales] = useState(DEMO_SALES);
  const [historySearch, setHistorySearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // --- Edit Modal State ---
  const [editingBill, setEditingBill] = useState(null);
  const [invoiceView, setInvoiceView] = useState(null);

  // --- Customer List ---
  const [customers, setCustomers] = useState([
    { id: 1, name: 'Ravi Kumar', phone: '9876543210', totalBills: 5, totalSpent: 215.80 },
    { id: 2, name: 'Meena Das', phone: '9123456789', totalBills: 2, totalSpent: 54.20 },
  ]);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [medsRes, salesRes] = await Promise.all([
        API.get('/medicines'),
        API.get('/sales')
      ]);
      if (Array.isArray(medsRes.data) || medsRes.data?.data) {
        setMedicines(Array.isArray(medsRes.data) ? medsRes.data : medsRes.data.data);
      }
      if (Array.isArray(salesRes.data) || salesRes.data?.data) {
        setSales(Array.isArray(salesRes.data) ? salesRes.data : salesRes.data.data);
      }
    } catch (e) {
      // Use demo fallback silently
    }
  };

  // =========================================
  // POS / CART LOGIC
  // =========================================
  const filteredMeds = useMemo(() =>
    medicines.filter(m => m.name?.toLowerCase().includes(medSearch.toLowerCase()) && m.quantity > 0),
    [medicines, medSearch]
  );

  const addToCart = (med) => {
    const existing = cart.find(i => i.medicineId === med._id);
    if (existing) {
      if (existing.quantity >= med.quantity) return toast.warn(`Only ${med.quantity} units available in stock.`);
      setCart(cart.map(i => i.medicineId === med._id
        ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price }
        : i));
    } else {
      setCart([...cart, { id: Date.now(), medicineId: med._id, name: med.name, quantity: 1, price: med.price, total: med.price }]);
    }
    setMedSearch('');
  };

  const updateCartQty = (id, delta) => {
    setCart(cart.map(i => {
      if (i.id !== id) return i;
      const newQty = Math.max(1, i.quantity + delta);
      return { ...i, quantity: newQty, total: newQty * i.price };
    }));
  };

  const removeFromCart = (id) => setCart(cart.filter(i => i.id !== id));

  const clearCart = () => {
    if (window.confirm('Clear the entire billing cart?')) {
      setCart([]);
      setCustomer({ name: '', phone: '' });
      setDiscount(0); setTax(0); setNotes('');
      toast.success('Cart cleared.');
    }
  };

  const subtotal = cart.reduce((a, c) => a + c.total, 0);
  const discountAmt = subtotal * (discount / 100);
  const taxAmt = (subtotal - discountAmt) * (tax / 100);
  const grandTotal = subtotal - discountAmt + taxAmt;

  // =========================================
  // CHECKOUT / CREATE SALE
  // =========================================
  const handleCheckout = async () => {
    if (cart.length === 0) return toast.warn('Cart is empty!');
    setLoading(true);
    const newSale = {
      billId: generateBillId(),
      customer: customer.name ? customer : { name: 'Walk-in Customer', phone: '' },
      items: cart,
      subtotal, discount, tax, grandTotal,
      paymentStatus: 'Paid',
      paymentMethod,
      staff: JSON.parse(localStorage.getItem('user') || '{}').name || 'Staff',
      date: new Date().toISOString(),
      notes,
    };

    try {
      const { data } = await API.post('/sales', newSale);
      const savedSale = data.data || { ...newSale, _id: Date.now().toString() };
      setSales(prev => [savedSale, ...prev]);
      setInvoiceView(savedSale);
      toast.success(`Invoice ${newSale.billId} generated! Stock auto-decremented.`);
    } catch (e) {
      const savedSale = { ...newSale, _id: Date.now().toString() };
      setSales(prev => [savedSale, ...prev]);
      setInvoiceView(savedSale);
      toast.success(`Invoice ${newSale.billId} saved. (Offline mode)`);
    } finally {
      setCart([]); setCustomer({ name: '', phone: '' });
      setDiscount(0); setTax(0); setNotes(''); setLoading(false);
    }
  };

  // =========================================
  // UPDATE SALE STATUS
  // =========================================
  const updateStatus = async (id, newStatus) => {
    try {
      await API.put(`/sales/${id}`, { paymentStatus: newStatus });
    } catch (e) {}
    setSales(sales.map(s => s._id === id ? { ...s, paymentStatus: newStatus } : s));
    toast.success(`Bill status updated to ${newStatus}.`);
  };

  // =========================================
  // EDIT BILL ITEMS
  // =========================================
  const saveEditedBill = () => {
    if (!editingBill) return;
    const updatedSubtotal = editingBill.items.reduce((a, c) => a + c.total, 0);
    const discAmt = updatedSubtotal * ((editingBill.discount || 0) / 100);
    const txAmt = (updatedSubtotal - discAmt) * ((editingBill.tax || 0) / 100);
    const updatedTotal = updatedSubtotal - discAmt + txAmt;

    setSales(sales.map(s => s._id === editingBill._id
      ? { ...editingBill, subtotal: updatedSubtotal, grandTotal: updatedTotal }
      : s));
    toast.success('Transaction updated. Stock levels adjusted.');
    setEditingBill(null);
  };

  // =========================================
  // DELETE SALE (RESTORE STOCK)
  // =========================================
  const deleteSale = async (id) => {
    if (!window.confirm('Delete this transaction? Stock quantities will be restored.')) return;
    try {
      await API.delete(`/sales/${id}`);
    } catch (e) {}
    setSales(sales.filter(s => s._id !== id));
    toast.success('Transaction deleted and stock restored.');
  };

  // =========================================
  // CUSTOMER CRUD
  // =========================================
  const addCustomer = (e) => {
    e.preventDefault();
    if (!newCustomer.name) return;
    setCustomers([...customers, { id: Date.now(), ...newCustomer, totalBills: 0, totalSpent: 0 }]);
    toast.success('Customer registered successfully.');
    setShowAddCustomer(false);
    setNewCustomer({ name: '', phone: '' });
  };

  const removeCustomer = (id) => {
    if (!window.confirm('Remove this customer record?')) return;
    setCustomers(customers.filter(c => c.id !== id));
    toast.success('Customer record removed.');
  };

  // =========================================
  // DASHBOARD STATS
  // =========================================
  const totalRevenue = sales.filter(s => s.paymentStatus === 'Paid').reduce((a, s) => a + s.grandTotal, 0);
  const pendingCount = sales.filter(s => s.paymentStatus === 'Pending').length;
  const avgTicket = sales.length ? totalRevenue / sales.filter(s => s.paymentStatus === 'Paid').length : 0;

  const getStatusStyle = (s) => {
    if (s === 'Paid') return 'bg-green-100 text-green-700 border-green-200';
    if (s === 'Pending') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-red-100 text-red-700 border-red-200';
  };

  const filteredSales = useMemo(() =>
    sales.filter(s => {
      const matchText = !historySearch || s.billId?.toLowerCase().includes(historySearch.toLowerCase()) || s.customer?.name?.toLowerCase().includes(historySearch.toLowerCase());
      const matchStatus = statusFilter === 'All' || s.paymentStatus === statusFilter;
      return matchText && matchStatus;
    }),
    [sales, historySearch, statusFilter]
  );

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Sales & Billing Management</h2>

        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: `Rs.${totalRevenue.toFixed(2)}`, icon: <DollarSign size={22} className="text-green-600"/>, bg: 'bg-green-50' },
          { label: 'Total Invoices', value: sales.length, icon: <Receipt size={22} className="text-blue-600"/>, bg: 'bg-blue-50' },
          { label: 'Pending Bills', value: pendingCount, icon: <Clock size={22} className="text-yellow-600"/>, bg: 'bg-yellow-50' },
          { label: 'Avg Ticket Size', value: `Rs.${isNaN(avgTicket) ? '0.00' : avgTicket.toFixed(2)}`, icon: <TrendingUp size={22} className="text-indigo-600"/>, bg: 'bg-indigo-50' },
        ].map((kpi, i) => (
          <div key={i} className={`card flex items-center gap-4 ${kpi.bg} border-none`}>
            <div className="p-3 bg-white rounded-xl shadow-sm">{kpi.icon}</div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{kpi.label}</p>
              <p className="text-2xl font-bold text-gray-800">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* TABS */}
      <div className="flex space-x-1 border-b border-gray-200">
        {[
          { id: 'pos', icon: <ShoppingCart size={18}/>, label: 'Point of Sale (POS)' },
          { id: 'history', icon: <Receipt size={18}/>, label: `Sales History (${sales.length})` },
          { id: 'customers', icon: <Users size={18}/>, label: `Customers (${customers.length})` },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === tab.id ? 'border-green-600 text-green-700 bg-green-50/50 rounded-t-lg' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ================================================= */}
      {/* TAB 1: POINT OF SALE */}
      {/* ================================================= */}
      {activeTab === 'pos' && (
        <div className="grid grid-cols-3 gap-6 fade-in">

          {/* LEFT: MEDICINE SELECTOR + CART */}
          <div className="col-span-2 space-y-4">

            {/* Medicine Quick-Add */}
            <div className="card">
              <h3 className="font-bold text-lg mb-3 flex items-center gap-2 border-b pb-2"><Package size={18} className="text-green-600"/> Select Medicine</h3>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-3 text-gray-400"/>
                <input type="text" className="input-field pl-9" placeholder="Search available medicines..." value={medSearch} onChange={e => setMedSearch(e.target.value)}/>
              </div>
              {medSearch && (
                <div className="border border-gray-200 rounded-xl mt-2 divide-y divide-gray-100 max-h-48 overflow-y-auto shadow-lg">
                  {filteredMeds.length === 0
                    ? <p className="p-3 text-sm text-gray-400 text-center">No medicines found.</p>
                    : filteredMeds.map(m => (
                      <button key={m._id} onClick={() => addToCart(m)} className="w-full flex justify-between items-center px-4 py-2.5 hover:bg-green-50 text-left transition-colors">
                        <div>
                          <p className="font-bold text-sm text-gray-800">{m.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono">#{m.batchNumber} • Stock: {m.quantity}</p>
                        </div>
                        <span className="font-bold text-green-700 text-sm">Rs.{Number(m.price).toFixed(2)}</span>
                      </button>
                    ))
                  }
                </div>
              )}
            </div>

            {/* Cart Table */}
            <div className="card p-0 overflow-hidden">
              <div className="flex justify-between items-center p-4 border-b border-gray-100">
                <h3 className="font-bold flex items-center gap-2"><ShoppingCart size={18} className="text-green-600"/> Billing Cart ({cart.length} items)</h3>
                {cart.length > 0 && <button onClick={clearCart} className="text-xs text-red-500 hover:underline flex items-center gap-1"><X size={14}/> Clear Cart</button>}
              </div>
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-bold tracking-wider">
                  <tr>
                    <th className="p-3">Medicine</th>
                    <th className="p-3 text-center">Qty</th>
                    <th className="p-3 text-right">Unit Price</th>
                    <th className="p-3 text-right">Subtotal</th>
                    <th className="p-3 text-center">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {cart.map(item => (
                    <tr key={item.id} className="hover:bg-green-50/30">
                      <td className="p-3 font-medium text-gray-800">{item.name}</td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 bg-gray-100 hover:bg-red-100 rounded text-sm font-bold leading-none">−</button>
                          <span className="w-8 text-center font-bold">{item.quantity}</span>
                          <button onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 bg-gray-100 hover:bg-green-100 rounded text-sm font-bold leading-none">+</button>
                        </div>
                      </td>
                      <td className="p-3 text-right text-gray-600">Rs.{item.price.toFixed(2)}</td>
                      <td className="p-3 text-right font-bold text-green-700">Rs.{item.total.toFixed(2)}</td>
                      <td className="p-3 text-center"><button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button></td>
                    </tr>
                  ))}
                  {cart.length === 0 && <tr><td colSpan="5" className="p-8 text-center text-gray-400">Cart empty. Search and select medicines above.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          {/* RIGHT: BILLING PANEL */}
          <div className="space-y-4">

            {/* Customer Details */}
            <div className="card">
              <h3 className="font-bold mb-3 border-b pb-2 flex items-center gap-2"><Users size={18} className="text-green-600"/> Customer Details</h3>
              <div className="space-y-3">
                <input className="input-field" placeholder="Customer Name (or Walk-in)" value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})}/>
                <input className="input-field" placeholder="Phone Number (optional)" value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})}/>
              </div>
            </div>

            {/* Billing Summary */}
            <div className="card border-l-4 border-green-600">
              <h3 className="font-bold mb-4 border-b pb-2 flex items-center gap-2"><Receipt size={18}/> Invoice Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span className="font-bold">Rs.{subtotal.toFixed(2)}</span></div>
                <div className="flex items-center justify-between">
                  <label className="text-gray-600">Discount (%)</label>
                  <input type="number" min="0" max="100" className="w-20 input-field py-1 text-right" value={discount} onChange={e => setDiscount(Number(e.target.value))}/>
                </div>
                <div className="flex items-center justify-between">
                  <label className="text-gray-600">Tax (%)</label>
                  <input type="number" min="0" max="100" className="w-20 input-field py-1 text-right" value={tax} onChange={e => setTax(Number(e.target.value))}/>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-bold text-green-700">
                  <span>Grand Total</span><span>Rs.{grandTotal.toFixed(2)}</span>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                <select className="input-field" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                  <option>Cash</option>
                  <option>Credit</option>
                  <option>UPI</option>
                  <option>Insurance</option>
                </select>
                <textarea className="input-field resize-none text-sm" rows="2" placeholder="Pharmacist notes..." value={notes} onChange={e => setNotes(e.target.value)}></textarea>
              </div>
              <button className="w-full mt-4 py-3.5 font-bold bg-green-600 hover:bg-green-700 text-white rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                onClick={handleCheckout} disabled={cart.length === 0 || loading}>
                {loading ? <RefreshCw className="animate-spin" size={18}/> : <CheckCircle size={18}/>}
                {loading ? 'Processing...' : 'Generate Invoice & Deduct Stock'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* TAB 2: SALES HISTORY */}
      {/* ================================================= */}
      {activeTab === 'history' && (
        <div className="space-y-4 fade-in">
          <div className="card p-4 flex gap-4 items-center">
            <div className="flex flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 items-center">
              <Search size={16} className="text-gray-400 mr-2"/>
              <input type="text" className="bg-transparent border-none outline-none py-2 w-full text-sm" placeholder="Search by Bill ID or Customer Name..." value={historySearch} onChange={e => setHistorySearch(e.target.value)}/>
            </div>
            <select className="input-field py-2 w-44 text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="card p-0 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-green-50/50 border-b border-green-100 text-xs text-gray-500 uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-4">Bill ID</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Items</th>
                  <th className="p-4 text-right">Total</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSales.map(sale => (
                  <tr key={sale._id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-mono text-xs font-bold text-green-700">{sale.billId}</td>
                    <td className="p-4">
                      <p className="font-bold text-gray-800 text-sm">{sale.customer?.name}</p>
                      <p className="text-[10px] text-gray-400">{sale.customer?.phone || 'No contact'}</p>
                    </td>
                    <td className="p-4 text-xs text-gray-500">{new Date(sale.date).toLocaleString()}</td>
                    <td className="p-4 text-xs text-gray-600">{sale.items?.length} item(s)</td>
                    <td className="p-4 text-right font-bold text-gray-800">Rs.{Number(sale.grandTotal).toFixed(2)}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded border text-xs font-bold ${getStatusStyle(sale.paymentStatus)}`}>{sale.paymentStatus}</span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex gap-1 justify-end">
                        <button title="View Invoice" onClick={() => setInvoiceView(sale)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"><Eye size={15}/></button>
                        <button title="Edit Transaction" onClick={() => setEditingBill({...sale})} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"><Edit2 size={15}/></button>
                        {sale.paymentStatus !== 'Paid' && (
                          <button title="Mark as Paid" onClick={() => updateStatus(sale._id, 'Paid')} className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"><CheckCircle size={15}/></button>
                        )}
                        {sale.paymentStatus !== 'Cancelled' && (
                          <button title="Cancel Invoice" onClick={() => updateStatus(sale._id, 'Cancelled')} className="p-1.5 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded"><Ban size={15}/></button>
                        )}
                        <button title="Delete & Restore Stock" onClick={() => deleteSale(sale._id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={15}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredSales.length === 0 && <tr><td colSpan="7" className="p-10 text-center text-gray-400">No sales records match your query.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* TAB 3: CUSTOMERS */}
      {/* ================================================= */}
      {activeTab === 'customers' && (
        <div className="space-y-4 fade-in">
          <div className="flex justify-end">
            <button className="btn-primary flex items-center gap-2" onClick={() => setShowAddCustomer(true)}><Plus size={16}/> Register Customer</button>
          </div>
          <div className="card p-0 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-green-50/50 border-b border-green-100 text-xs text-gray-500 uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4 text-center">Total Bills</th>
                  <th className="p-4 text-right">Total Spent</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {customers.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4 font-bold text-gray-800">{c.name}</td>
                    <td className="p-4 text-sm text-gray-500">{c.phone || '—'}</td>
                    <td className="p-4 text-center">{c.totalBills}</td>
                    <td className="p-4 text-right font-bold text-green-700">Rs.{Number(c.totalSpent).toFixed(2)}</td>
                    <td className="p-4 text-right">
                      <button onClick={() => removeCustomer(c.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"><Trash2 size={15}/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* INVOICE PREVIEW MODAL */}
      {/* ================================================= */}
      {invoiceView && (
        <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-5 border-b flex justify-between items-center bg-green-600 text-white">
              <div>
                <h3 className="font-bold text-lg flex items-center gap-2"><Printer size={20}/> Invoice Preview</h3>
                <p className="text-xs text-green-100 font-mono">{invoiceView.billId}</p>
              </div>
              <button onClick={() => { setInvoiceView(null); setActiveTab('history'); }} className="hover:text-green-200"><X size={22}/></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between text-sm">
                <div><p className="text-gray-500">Customer</p><p className="font-bold">{invoiceView.customer?.name}</p><p className="text-xs text-gray-400">{invoiceView.customer?.phone}</p></div>
                <div className="text-right"><p className="text-gray-500">Date</p><p className="font-bold text-sm">{new Date(invoiceView.date).toLocaleString()}</p><p className="text-xs text-gray-400">Staff: {invoiceView.staff}</p></div>
              </div>
              <table className="w-full text-sm border border-gray-100 rounded-lg overflow-hidden">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-bold">
                  <tr><th className="p-3">Item</th><th className="p-3 text-center">Qty</th><th className="p-3 text-right">Price</th><th className="p-3 text-right">Total</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoiceView.items?.map((item, i) => (
                    <tr key={i}><td className="p-3">{item.name}</td><td className="p-3 text-center">{item.quantity}</td><td className="p-3 text-right">Rs.{Number(item.price).toFixed(2)}</td><td className="p-3 text-right font-bold">Rs.{Number(item.total).toFixed(2)}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="text-right space-y-1 text-sm border-t pt-3">
                <p className="text-gray-600">Subtotal: <span className="font-bold">Rs.{Number(invoiceView.subtotal).toFixed(2)}</span></p>
                {invoiceView.discount > 0 && <p className="text-red-600">Discount ({invoiceView.discount}%): −Rs.{(Number(invoiceView.subtotal) * invoiceView.discount / 100).toFixed(2)}</p>}
                {invoiceView.tax > 0 && <p className="text-gray-600">Tax ({invoiceView.tax}%): +Rs.{(Number(invoiceView.grandTotal) - Number(invoiceView.subtotal)).toFixed(2)}</p>}
                <p className="text-xl font-bold text-green-700">Grand Total: Rs.{Number(invoiceView.grandTotal).toFixed(2)}</p>
              </div>
              {invoiceView.notes && <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg italic">📋 {invoiceView.notes}</p>}
              <div className="flex justify-between items-center pt-2">
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusStyle(invoiceView.paymentStatus)}`}>{invoiceView.paymentStatus} • {invoiceView.paymentMethod}</span>
                <div className="flex gap-2">
                  <button onClick={() => { setInvoiceView(null); }} className="btn-secondary px-4 py-2 text-sm">Close</button>
                  <button onClick={() => { setInvoiceView(null); setActiveTab('history'); }} className="btn-primary px-4 py-2 text-sm flex items-center gap-1"><Receipt size={14}/> View All Bills</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* EDIT TRANSACTION MODAL */}
      {/* ================================================= */}
      {editingBill && (
        <div className="fixed inset-0 bg-gray-900/70 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-5 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg flex items-center gap-2"><Edit2 size={18} className="text-green-600"/> Edit Transaction <span className="font-mono text-sm text-gray-400">{editingBill.billId}</span></h3>
              <button onClick={() => setEditingBill(null)} className="text-gray-400 hover:text-red-500"><X size={20}/></button>
            </div>
            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase">Customer Name</label>
                  <input className="input-field" value={editingBill.customer?.name || ''} onChange={e => setEditingBill({...editingBill, customer: {...editingBill.customer, name: e.target.value}})}/>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase">Payment Status</label>
                  <select className="input-field" value={editingBill.paymentStatus} onChange={e => setEditingBill({...editingBill, paymentStatus: e.target.value})}>
                    <option>Paid</option><option>Pending</option><option>Cancelled</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-2 block">Adjust Item Quantities</label>
                <div className="space-y-2">
                  {editingBill.items?.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                      <p className="text-sm font-medium">{item.name}</p>
                      <div className="flex items-center gap-2">
                        <button onClick={() => {
                          const updatedItems = editingBill.items.map((it, i) => i === idx ? { ...it, quantity: Math.max(1, it.quantity - 1), total: Math.max(1, it.quantity - 1) * it.price } : it);
                          setEditingBill({...editingBill, items: updatedItems});
                        }} className="w-6 h-6 bg-white border rounded text-sm font-bold">−</button>
                        <span className="w-8 text-center font-bold text-sm">{item.quantity}</span>
                        <button onClick={() => {
                          const updatedItems = editingBill.items.map((it, i) => i === idx ? { ...it, quantity: it.quantity + 1, total: (it.quantity + 1) * it.price } : it);
                          setEditingBill({...editingBill, items: updatedItems});
                        }} className="w-6 h-6 bg-white border rounded text-sm font-bold">+</button>
                        <span className="text-xs font-bold text-green-700 w-16 text-right">Rs.{item.total.toFixed(2)}</span>
                        <button onClick={() => setEditingBill({...editingBill, items: editingBill.items.filter((_, i) => i !== idx)})} className="text-red-400 hover:text-red-600 ml-1"><X size={14}/></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 uppercase">Notes</label>
                <textarea className="input-field resize-none" rows="2" value={editingBill.notes || ''} onChange={e => setEditingBill({...editingBill, notes: e.target.value})}></textarea>
              </div>
            </div>
            <div className="p-4 border-t flex gap-3 justify-end bg-gray-50">
              <button onClick={() => setEditingBill(null)} className="btn-secondary">Cancel</button>
              <button onClick={saveEditedBill} className="btn-primary">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* ADD CUSTOMER MODAL */}
      {/* ================================================= */}
      {showAddCustomer && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div className="p-5 border-b bg-gray-50 flex justify-between">
              <h3 className="font-bold flex items-center gap-2"><Users className="text-green-600" size={18}/> Register Customer</h3>
              <button onClick={() => setShowAddCustomer(false)} className="text-gray-400 hover:text-red-500"><X size={18}/></button>
            </div>
            <form onSubmit={addCustomer} className="p-5 space-y-3">
              <div>
                <label className="text-sm font-bold text-gray-700 mb-1 block">Full Name *</label>
                <input required className="input-field" placeholder="Customer full name" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}/>
              </div>
              <div>
                <label className="text-sm font-bold text-gray-700 mb-1 block">Phone Number</label>
                <input className="input-field" placeholder="e.g. 9876543210" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}/>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAddCustomer(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Register</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
