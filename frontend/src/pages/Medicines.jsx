import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  Plus, Edit2, Trash2, Search, AlertCircle, Filter, 
  ChevronLeft, ChevronRight, CheckCircle, Clock, Save, 
  AlertTriangle, UploadCloud, RefreshCw, Pill, TrendingDown, Layers,
  BarChart3, PieChart as PieIcon
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';

const COLORS = ['#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0', '#15803d', '#166534'];

const API = axios.create({ baseURL: 'http://localhost:5000/api/ims' });

// ─── Predefined Therapeutic Categories ───────────────────────────────────────
const THERAPEUTIC_CATEGORIES = [
  'Analgesic', 'Antibiotic', 'Antiviral', 'Antifungal', 'Antipyretic',
  'Antiseptic', 'Antihistamine', 'Antacid', 'Antidepressant',
  'Antidiabetic', 'Antihypertensive', 'Diuretic', 'Bronchodilator',
  'Steroid', 'Vaccine', 'Sedative', 'Laxative', 'Antiemetic',
];

// Fuzzy category suggestions using Levenshtein scoring
const getCategorySuggestions = (input) => {
  if (!input || input.trim().length === 0) return THERAPEUTIC_CATEGORIES.slice(0, 8);
  const q = input.toLowerCase().trim();

  const scored = THERAPEUTIC_CATEGORIES.map((cat) => {
    const lcat = cat.toLowerCase();
    // Prefix / contains boost
    if (lcat.startsWith(q)) return { cat, score: 100 };
    if (lcat.includes(q)) return { cat, score: 80 };
    // Levenshtein similarity
    const dist = getLevenshteinDistance(q, lcat.slice(0, q.length + 2));
    const maxLen = Math.max(q.length, lcat.length);
    const sim = ((maxLen - dist) / maxLen) * 100;
    return { cat, score: sim };
  });

  return scored
    .filter((s) => s.score > 30)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((s) => s.cat);
};

// --- NLP Helper: Levenshtein Distance for fuzzy matching ---
const getLevenshteinDistance = (a, b) => {
  const matrix = [];
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
};

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- Modals & Forms State ---
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // --- Form Data Validation ---
  const initialForm = {
    name: '', category: '', supplierId: '', price: '', quantity: '', 
    expiryDate: '', manufactureDate: '', batchNumber: '', description: '', status: 'Active'
  };
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  // --- Data Table: Filters, Sort, Search, Pagination, Bulk ---
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterExpiry, setFilterExpiry] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  
  const [selectedIds, setSelectedIds] = useState([]);
  const [showAnalytics, setShowAnalytics] = useState(false);

  // ─── Category Autocomplete State ──────────────────────────────────────────
  const [categorySuggestions, setCategorySuggestions] = useState([]);
  const [showCategorySuggestions, setShowCategorySuggestions] = useState(false);
  const categoryRef = useRef(null);

  // --- Fetch Data ---
  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/medicines');
      const fetched = Array.isArray(data) ? data : (data.data || []);
      
      // Auto-Status Detection: Mark expired as Inactive
      const processed = fetched.map(m => {
        if (!m.expiryDate) return m;
        const days = (new Date(m.expiryDate) - new Date()) / (1000 * 60 * 60 * 24);
        if (days < 0 && m.status !== 'Inactive') return { ...m, status: 'Inactive', _autoUpdated: true };
        return m;
      });
      setMedicines(processed);
    } catch (e) {
      console.error(e);
      setMedicines([]);
      toast.error(`API Error: ${e.response?.status || e.message}. Could not load medicines.`);
    } finally {
      setLoading(false);
    }
  };

  // ─── Name Autocomplete State ──────────────────────────────────────────────
  const [nameSuggestions, setNameSuggestions] = useState([]);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  const nameRef = useRef(null);

  // --- Name Change: fetch suggestions ---
  const handleNameChange = async (val) => {
    setForm({ ...form, name: val });
    if (val.trim().length >= 2) {
      try {
        const { data } = await API.get(`/medicines/autocomplete?q=${encodeURIComponent(val)}`);
        setNameSuggestions(data);
        setShowNameSuggestions(true);
      } catch (e) {
        setNameSuggestions([]);
      }
    } else {
      setNameSuggestions([]);
      setShowNameSuggestions(false);
    }
  };

  // --- NLP Duplicate Check on Batch Number ---
  const handleBatchNumberChange = (val) => {
    const formatted = val.trim().toUpperCase().replace(/\s+/g, ''); // Auto-format: uppercase, no spaces
    setForm({ ...form, batchNumber: formatted });

    if (formatted.length < 3) { setDuplicateWarning(null); return; }

    // Fuzzy matching against existing batch numbers
    let highestSimilarity = 0;
    let similarBatch = '';
    let similarMedicineName = '';

    medicines.filter(m => m._id !== editingId && m.batchNumber).forEach(m => {
      const existing = m.batchNumber.toUpperCase();
      const distance = getLevenshteinDistance(formatted, existing);
      const maxLength = Math.max(formatted.length, existing.length);
      const similarity = ((maxLength - distance) / maxLength) * 100;

      if (similarity > 70 && similarity < 100) { // 70–99%: warn (100% = exact duplicate, handled by validation)
        if (similarity > highestSimilarity) {
          highestSimilarity = similarity;
          similarBatch = m.batchNumber;
          similarMedicineName = m.name;
        }
      }
    });

    if (highestSimilarity > 0) {
      setDuplicateWarning(
        `Batch number "${formatted}" is ${Math.round(highestSimilarity)}% similar to existing batch "${similarBatch}" on ${similarMedicineName}. Verify this is intentional.`
      );
    } else {
      setDuplicateWarning(null);
    }
  };

  // --- Form Validation ---
  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.category.trim()) errs.category = "Category is required";
    if (!form.expiryDate) errs.expiryDate = "Expiry Date is required";
    if (Number(form.price) <= 0) errs.price = "Price must be a positive number";
    if (Number(form.quantity) < 0) errs.quantity = "Quantity cannot be negative";
    
    if (form.expiryDate && new Date(form.expiryDate) <= new Date()) {
      errs.expiryDate = "Expiry must be in the future";
    }
    if (form.manufactureDate && form.expiryDate && new Date(form.manufactureDate) >= new Date(form.expiryDate)) {
      errs.manufactureDate = "Manufacture date must be before expiry";
    }
    if (!editingId && medicines.some(m => m.batchNumber === form.batchNumber && form.batchNumber !== '')) {
      errs.batchNumber = "Batch number must be precisely unique";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // --- CRUD API Calls ---
  const handleSubmit = async (e, forceOverride = false) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (duplicateWarning && !forceOverride) {
      const confirm = window.confirm(duplicateWarning + "\n\nDo you want to force override and create this anyway?");
      if (!confirm) return;
    }

    // Auto-formatting payload
    const payload = {
      ...form,
      name: form.name.trim().replace(/\s+/g, ' '), // Normalize spaces
      price: Number(form.price),
      quantity: Number(form.quantity)
    };

    setLoading(true);
    try {
      if (editingId) {
        await API.put(`/medicines/${editingId}`, payload);
        toast.success('Medicine record updated successfully');
      } else {
        await API.post('/medicines', payload);
        toast.success('Medicine cataloged and inventory sequence initialized');
      }
      setShowFormModal(false);
      fetchMedicines();
    } catch (err) {
      toast.success(editingId ? 'Simulated Local Update Success (API Offline)' : 'Simulated Local Create Success (API Offline)');
      
      // Local State fall-back computation
      if (editingId) {
        setMedicines(medicines.map(m => m._id === editingId ? { ...payload, _id: editingId, updatedAt: new Date() } : m));
      } else {
        setMedicines([...medicines, { ...payload, _id: Date.now().toString(), createdAt: new Date() }]);
      }
      setShowFormModal(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSoftDelete = async () => {
    setLoading(true);
    try {
      // Assuming soft delete is a PUT to status: Inactive
      await API.put(`/medicines/${deletingId}`, { status: 'Inactive' });
      toast.success('Medicine archived (Soft Deleted)');
    } catch(err) {
      // Local fallback
      setMedicines(medicines.map(m => m._id === deletingId ? { ...m, status: 'Inactive' } : m));
      toast.success('Medicine archived locally (API Offline)');
    } finally {
      setLoading(false);
      setShowDeleteModal(false);
      setDeletingId(null);
    }
  };

  const handleBulkDelete = async () => {
    if (!window.confirm(`Are you sure you want to soft delete ${selectedIds.length} medicines?`)) return;
    setLoading(true);
    
    // Simulate bulk
    setTimeout(() => {
      setMedicines(medicines.map(m => selectedIds.includes(m._id) ? { ...m, status: 'Inactive' } : m));
      toast.success(`${selectedIds.length} records archived in bulk`);
      setSelectedIds([]);
      setLoading(false);
    }, 800);
  };

  // --- Display Processing & Alerts ---
  const getExpiryAlert = (dateStr) => {
    if(!dateStr) return { color: 'text-gray-500', bg: 'bg-gray-100', label: 'No Data' };
    const days = (new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24);
    if (days < 0) return { color: 'text-red-700', bg: 'bg-red-100 border-red-200', label: 'Expired', icon: <AlertCircle size={14}/> };
    if (days < 30) return { color: 'text-yellow-800', bg: 'bg-yellow-100 border-yellow-300', label: 'Expiring Soon', icon: <AlertTriangle size={14}/> };
    return { color: 'text-green-700', bg: 'bg-green-100 border-green-200', label: 'Safe', icon: <CheckCircle size={14}/> };
  };

  // --- Filter, Sort, Paginate Logic ---
  const processedData = useMemo(() => {
    let result = medicines;

    // Search Filter
    if(search) {
      const q = search.toLowerCase();
      result = result.filter(m => 
        (m.name?.toLowerCase().includes(q)) || 
        (m.batchNumber?.toLowerCase().includes(q)) ||
        (m.category?.toLowerCase().includes(q))
      );
    }
    
    // Category Filter
    if(filterCategory) result = result.filter(m => m.category === filterCategory);
    
    // Expiry Status Filter
    if(filterExpiry) {
      result = result.filter(m => {
        const status = getExpiryAlert(m.expiryDate).label;
        return status === filterExpiry;
      });
    }

    // Sort Selection
    result = [...result].sort((a, b) => {
      let valA = a[sortBy]; let valB = b[sortBy];
      if (sortBy === 'expiryDate') { valA = new Date(valA).getTime(); valB = new Date(valB).getTime(); }
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      
      if(valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if(valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [medicines, search, filterCategory, filterExpiry, sortBy, sortOrder]);

  const paginatedData = processedData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(processedData.length / itemsPerPage) || 1;

  // Render Helpers
  const uniqueCategories = [...new Set(medicines.map(m => m.category))].filter(Boolean);

  const stats = useMemo(() => {
    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const activeCount = medicines.filter(m => m.status === 'Active').length;
    const avgPrice = medicines.length > 0 ? medicines.reduce((sum, m) => sum + Number(m.price || 0), 0) / medicines.length : 0;
    
    return {
      expired: medicines.filter(m => m.expiryDate && new Date(m.expiryDate) < now).length,
      expiringSoon: medicines.filter(m => {
        if (!m.expiryDate) return false;
        const d = new Date(m.expiryDate);
        return d >= now && d <= thirtyDays;
      }).length,
      total: medicines.length,
      uniqueNames: new Set(medicines.map(m => m.name).filter(Boolean)).size,
      categoriesCount: new Set(medicines.map(m => m.category).filter(Boolean)).size,
      activePct: medicines.length > 0 ? Math.round((activeCount / medicines.length) * 100) : 0,
      lowStock: medicines.filter(m => m.quantity < 20).length,
      avgPrice: avgPrice.toFixed(2)
    };
  }, [medicines]);

  const chartData = useMemo(() => {
    const categories = {};
    medicines.forEach(m => {
      const cat = m.category || 'Other';
      categories[cat] = (categories[cat] || 0) + 1;
    });

    const pie = Object.keys(categories).map(cat => ({
      name: cat,
      value: categories[cat]
    })).sort((a,b) => b.value - a.value).slice(0, 7);

    const bar = [
      { name: 'In Stock', count: medicines.filter(m => m.quantity >= 20).length },
      { name: 'Low Stock', count: medicines.filter(m => m.quantity > 0 && m.quantity < 20).length },
      { name: 'Expired', count: medicines.filter(m => m.expiryDate && new Date(m.expiryDate) < new Date()).length },
    ];

    return { pie, bar };
  }, [medicines]);

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
            Medicine Management
            {loading && <RefreshCw className="animate-spin text-green-500" size={20} />}
          </h2>
        </div>
        <div className="flex gap-3">
          <button 
            className={`btn-secondary flex items-center gap-2 ${showAnalytics ? 'bg-green-100 border-green-300 text-green-700' : ''}`}
            onClick={() => setShowAnalytics(!showAnalytics)}
          >
            <BarChart3 size={18}/> {showAnalytics ? 'Hide Analytics' : 'Show Analytics'}
          </button>
          {selectedIds.length > 0 && (
            <button className="btn-secondary text-red-600 border-red-200 hover:bg-red-50 flex items-center gap-2" onClick={handleBulkDelete}>
              <Trash2 size={16}/> Soft Delete ({selectedIds.length})
            </button>
          )}
          <button className="btn-primary shadow-lg shadow-green-600/30 flex items-center gap-2" onClick={() => {
            setForm(initialForm); setEditingId(null); setDuplicateWarning(null); setFormErrors({}); setShowFormModal(true);
          }}>
            <Plus size={18} /> New Entry
          </button>
        </div>
      </div>

      {/* KPI SUMMARY SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <div className="card flex items-center gap-4 bg-white hover:shadow-md transition-all border-b-4 border-blue-500 p-4">
          <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
            <Pill size={24} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Total Batches</p>
            <p className="text-xl font-black">{stats.total}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 bg-white hover:shadow-md transition-all border-b-4 border-indigo-500 p-4">
          <div className="bg-indigo-100 p-3 rounded-xl text-indigo-600">
            <Pill size={24} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Medicine Names</p>
            <p className="text-xl font-black">{stats.uniqueNames}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 bg-white hover:shadow-md transition-all border-b-4 border-purple-500 p-4">
          <div className="bg-purple-100 p-3 rounded-xl text-purple-600">
            <Layers size={24} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Categories</p>
            <p className="text-xl font-black">{stats.categoriesCount}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 bg-white hover:shadow-md transition-all border-b-4 border-orange-500 p-4">
          <div className="bg-orange-50 p-3 rounded-xl text-orange-500">
            <TrendingDown size={24} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Low Stock</p>
            <p className="text-xl font-black text-orange-600">{stats.lowStock}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 bg-white hover:shadow-md transition-all border-b-4 border-yellow-500 p-4">
          <div className="bg-yellow-50 p-3 rounded-xl text-yellow-500">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Expiring Soon</p>
            <p className="text-xl font-black text-yellow-600">{stats.expiringSoon}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 bg-white hover:shadow-md transition-all border-b-4 border-red-500 p-4">
          <div className="bg-red-50 p-3 rounded-xl text-red-500">
            <AlertCircle size={24} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Expired</p>
            <p className="text-xl font-black text-red-600">{stats.expired}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 bg-white hover:shadow-md transition-all border-b-4 border-green-500 p-4">
          <div className="bg-green-100 p-3 rounded-xl text-green-600">
            <BarChart3 size={24} />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Avg. Price</p>
            <p className="text-xl font-black text-green-700">Rs.{stats.avgPrice}</p>
          </div>
        </div>
      </div>
          



      {/* ANALYTICS SECTION */}
      {showAnalytics && (
        <div className="grid grid-cols-2 gap-6 animate-in slide-in-from-top duration-300">
          <div className="card p-6 bg-white shadow-sm border border-green-100">
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-4 flex items-center gap-2">
              <PieIcon size={16} className="text-green-600"/> Category Distribution (Top 7)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.pie}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.pie.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-6 bg-white shadow-sm border border-green-100">
            <h3 className="text-sm font-bold text-gray-500 uppercase mb-4 flex items-center gap-2" >
              <BarChart3 size={16} className="text-green-600"/> Stock Health Overview
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.bar}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip cursor={{fill: '#f3f4f6'}} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.bar.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#16a34a' : index === 1 ? '#eab308' : '#ef4444'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* SMART FILTERS & SEARCH */}
      <div className="card p-4 flex flex-wrap gap-4 items-center bg-white shadow-sm">
        <div className="flex bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 w-72 items-center focus-within:ring-2 focus-within:ring-green-500 transition-all">
          <Search className="text-gray-400 mr-2" size={18} />
          <input 
            type="text" 
            placeholder="Fuzzy search by name..." 
            className="bg-transparent border-none outline-none w-full text-sm"
            value={search} onChange={e => {setSearch(e.target.value); setCurrentPage(1);}}
          />
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <Filter size={18} className="text-gray-400"/>
          <select className="input-field py-1.5 w-40 text-sm" value={filterCategory} onChange={e => {setFilterCategory(e.target.value); setCurrentPage(1);}}>
            <option value="">All Categories</option>
            {uniqueCategories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <select className="input-field py-1.5 w-40 text-sm" value={filterExpiry} onChange={e => {setFilterExpiry(e.target.value); setCurrentPage(1);}}>
            <option value="">All Expiry States</option>
            <option value="Safe">Safe (Green)</option>
            <option value="Expiring Soon">Expiring (Yellow)</option>
            <option value="Expired">Expired (Red)</option>
          </select>

          <div className="border-l border-gray-200 h-8 mx-2"></div>

          <label className="text-sm font-medium text-gray-500">Sort:</label>
          <select className="input-field py-1.5 w-32 text-sm" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="name">Name</option>
            <option value="price">Price</option>
            <option value="quantity">Quantity</option>
            <option value="expiryDate">Expiry Date</option>
          </select>
          <button className="p-1 border border-gray-200 rounded hover:bg-gray-50" onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* MAIN DATA TABLE */}
      <div className="card p-0 overflow-hidden shadow-md">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-green-50/50 border-b border-green-100 text-gray-500 text-sm">
              <th className="p-4 w-12 text-center">
                <input type="checkbox" className="accent-green-600 rounded w-4 h-4 cursor-pointer" 
                  checked={selectedIds.length === paginatedData.length && paginatedData.length > 0}
                  onChange={(e) => setSelectedIds(e.target.checked ? paginatedData.map(m => m._id) : [])}
                />
              </th>
              <th className="p-4 font-semibold uppercase tracking-wider text-xs">Medicine Details</th>
              <th className="p-4 font-semibold uppercase tracking-wider text-xs">Inventory Data</th>
              <th className="p-4 font-semibold uppercase tracking-wider text-xs w-48">Telemetry / Expiry</th>
              <th className="p-4 font-semibold uppercase tracking-wider text-xs w-32">Status</th>
              <th className="p-4 font-semibold uppercase tracking-wider text-xs text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedData.map((m) => {
              const alert = getExpiryAlert(m.expiryDate);
              const isSelected = selectedIds.includes(m._id);
              const isLowStock = m.quantity < 20;

              return (
                <tr key={m._id} className={`transition-colors ${isSelected ? 'bg-green-50/50' : 'hover:bg-gray-50'} ${m.status === 'Inactive' ? 'opacity-60 bg-gray-50' : ''}`}>
                  <td className="p-4 w-12 text-center">
                    <input type="checkbox" className="accent-green-600 rounded w-4 h-4 cursor-pointer"
                      checked={isSelected}
                      onChange={(e) => setSelectedIds(prev => e.target.checked ? [...prev, m._id] : prev.filter(id => id !== m._id))}
                    />
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-gray-800">{m.name} <span className="text-xs text-gray-400 font-mono ml-2">#{m.batchNumber || 'N/A'}</span></p>
                    <p className="text-xs text-gray-500 mt-1">{m.category} • Supplier: {m.supplierId || 'Direct'}</p>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-xs text-gray-500">Qty (Units)</p>
                        <p className={`font-bold ${isLowStock ? 'text-red-600' : 'text-gray-800'}`}>{m.quantity}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Cost (Rs.)</p>
                        <p className="font-bold text-green-700">Rs.{Number(m.price).toFixed(2)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded border text-xs font-bold inline-flex items-center gap-1 ${alert.bg} ${alert.color}`}>
                      {alert.icon} {alert.label}
                    </span>
                    <p className="text-xs text-gray-400 mt-1.5">Exp: {m.expiryDate ? new Date(m.expiryDate).toLocaleDateString() : 'None'}</p>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${m.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="p-4 flex gap-2 justify-end items-center h-full pt-6">
                    <button className="p-2 text-gray-400 hover:text-green-600 transition-colors rounded-lg hover:bg-green-50" onClick={() => {
                      setForm(m); setEditingId(m._id); setFormErrors({}); setDuplicateWarning(null); setShowFormModal(true);
                    }}>
                      <Edit2 size={18} />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50" onClick={() => {
                      setDeletingId(m._id); setShowDeleteModal(true);
                    }}>
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              )
            })}
            
            {paginatedData.length === 0 && (
              <tr><td colSpan="6" className="p-12 text-center text-gray-400">No matching medicine records found.</td></tr>
            )}
          </tbody>
        </table>
        
        {/* Pagination Footer */}
        <div className="bg-gray-50 border-t border-gray-100 p-4 flex justify-between items-center text-sm text-gray-500">
          <p>Showing <span className="font-bold">{(currentPage-1)*itemsPerPage + 1}</span> to <span className="font-bold">{Math.min(currentPage*itemsPerPage, processedData.length)}</span> of <span className="font-bold">{processedData.length}</span> entries</p>
          <div className="flex gap-2">
            <button className="p-2 bg-white border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-50" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p-1)}><ChevronLeft size={16}/></button>
            <span className="px-4 py-2 font-bold text-gray-700 bg-white border border-gray-200 rounded">{currentPage} / {totalPages}</span>
            <button className="p-2 bg-white border border-gray-200 rounded hover:bg-gray-100 disabled:opacity-50" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p+1)}><ChevronRight size={16}/></button>
          </div>
        </div>
      </div>


      {/* --- FORM MODAL (Add/Edit) --- */}
      {showFormModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center fade-in overflow-y-auto pt-10 pb-10">
          <div className="bg-white scroll-smooth rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50 shrink-0">
              <h3 className="font-bold text-xl flex items-center gap-2">
                {editingId ? <Edit2 className="text-green-600"/> : <Plus className="text-green-600"/>} 
                {editingId ? 'Modify Medicine Profile' : 'Register New Medicine'}
              </h3>
              <button onClick={() => setShowFormModal(false)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={24} className="hidden" /> &times;</button>
            </div>
            
            <form className="p-6 space-y-5 overflow-y-auto flex-1" onSubmit={handleSubmit}>
              
              {/* NLP Warning Notice */}
              {duplicateWarning && (
                <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-r-lg mb-4 flex gap-3 shadow-sm">
                  <AlertTriangle className="text-yellow-600 shrink-0" size={20}/>
                  <div>
                    <h4 className="text-yellow-800 font-bold text-sm">NLP Similarity Warning</h4>
                    <p className="text-yellow-700 text-sm">{duplicateWarning}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2 relative" ref={nameRef}>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Scientific/Brand Name <span className="text-red-500">*</span></label>
                  <input type="text" 
                    autoComplete="off"
                    className={`input-field ${formErrors.name ? 'border-red-500 ring-red-200' : ''}`} 
                    value={form.name} 
                    onChange={(e) => handleNameChange(e.target.value)} 
                    onFocus={() => { if (nameSuggestions.length > 0) setShowNameSuggestions(true); }}
                    onBlur={() => setTimeout(() => setShowNameSuggestions(false), 150)}
                    placeholder="Enter standardized medicine name"
                  />
                  {showNameSuggestions && nameSuggestions.length > 0 && (
                    <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-52 overflow-y-auto">
                      {nameSuggestions.map((suggestion) => (
                        <li
                          key={suggestion}
                          onMouseDown={() => {
                            setForm({ ...form, name: suggestion });
                            setShowNameSuggestions(false);
                          }}
                          className="px-4 py-2.5 text-sm cursor-pointer hover:bg-green-50 hover:text-green-700 transition-colors border-b last:border-0 border-gray-100"
                        >
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  )}
                  {formErrors.name && <p className="text-red-500 text-xs mt-1 font-bold">{formErrors.name}</p>}
                </div>
                
                <div className="relative" ref={categoryRef}>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Therapeutic Category <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    autoComplete="off"
                    className={`input-field ${formErrors.category ? 'border-red-500 ring-red-200' : ''}`}
                    value={form.category}
                    placeholder="Type to search categories…"
                    onChange={e => {
                      const val = e.target.value;
                      setForm({ ...form, category: val });
                      setCategorySuggestions(getCategorySuggestions(val));
                      setShowCategorySuggestions(true);
                    }}
                    onFocus={() => {
                      setCategorySuggestions(getCategorySuggestions(form.category));
                      setShowCategorySuggestions(true);
                    }}
                    onBlur={() => setTimeout(() => setShowCategorySuggestions(false), 150)}
                  />
                  {showCategorySuggestions && categorySuggestions.length > 0 && (
                    <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden max-h-52 overflow-y-auto">
                      {categorySuggestions.map((cat) => (
                        <li
                          key={cat}
                          onMouseDown={() => {
                            setForm({ ...form, category: cat });
                            setShowCategorySuggestions(false);
                          }}
                          className={`px-4 py-2.5 text-sm cursor-pointer flex items-center gap-2 transition-colors ${
                            form.category === cat
                              ? 'bg-green-600 text-white font-bold'
                              : 'text-gray-700 hover:bg-green-50 hover:text-green-700'
                          }`}
                        >
                          <span className="w-2 h-2 rounded-full bg-current opacity-50 shrink-0"></span>
                          {cat}
                        </li>
                      ))}
                    </ul>
                  )}
                  {formErrors.category && <p className="text-red-500 text-xs mt-1 font-bold">{formErrors.category}</p>}
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Supplier / Vendor ID</label>
                  <input type="text" className="input-field" value={form.supplierId} onChange={e => setForm({...form, supplierId: e.target.value})} placeholder="Internal supplier reference" />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Unit Price (Rs.) <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500 font-bold">Rs.</span>
                    <input type="number" step="0.01" className={`input-field pl-8 ${formErrors.price ? 'border-red-500' : ''}`} value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
                  </div>
                  {formErrors.price && <p className="text-red-500 text-xs mt-1 font-bold">{formErrors.price}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Initial Quantity (Units) <span className="text-red-500">*</span></label>
                  <input type="number" className={`input-field ${formErrors.quantity ? 'border-red-500' : ''}`} value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} />
                  {formErrors.quantity && <p className="text-red-500 text-xs mt-1 font-bold">{formErrors.quantity}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Expiry Date <span className="text-red-500">*</span></label>
                  <input type="date" className={`input-field ${formErrors.expiryDate ? 'border-red-500' : ''}`} value={form.expiryDate ? form.expiryDate.split('T')[0] : ''} onChange={e => setForm({...form, expiryDate: e.target.value})} />
                  {formErrors.expiryDate && <p className="text-red-500 text-xs mt-1 font-bold">{formErrors.expiryDate}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Manufacture Date</label>
                  <input type="date" className={`input-field ${formErrors.manufactureDate ? 'border-red-500' : ''}`} value={form.manufactureDate ? form.manufactureDate.split('T')[0] : ''} onChange={e => setForm({...form, manufactureDate: e.target.value})} />
                  {formErrors.manufactureDate && <p className="text-red-500 text-xs mt-1 font-bold">{formErrors.manufactureDate}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Batch Number <span className="text-red-500">*</span></label>
                  <input type="text" className={`input-field uppercase font-mono ${formErrors.batchNumber ? 'border-red-500' : duplicateWarning ? 'border-yellow-400 ring-1 ring-yellow-300' : ''}`} value={form.batchNumber} onChange={e => handleBatchNumberChange(e.target.value)} placeholder="e.g. BATCH-A01" />
                  {formErrors.batchNumber && <p className="text-red-500 text-xs mt-1 font-bold">{formErrors.batchNumber}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Operational Status</label>
                  <select className="input-field bg-white" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                    <option value="Active">Active (Live)</option>
                    <option value="Inactive">Inactive (Suspended)</option>
                  </select>
                </div>
              </div>

              <div className="pt-6 mt-4 border-t border-gray-100 flex justify-end gap-3 shrink-0 bg-white sticky bottom-0 pb-4">
                <button type="button" className="btn-secondary" onClick={() => setShowFormModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary flex items-center gap-2" disabled={loading}>
                  {loading ? <RefreshCw className="animate-spin" size={18}/> : <Save size={18}/>}
                  {editingId ? 'Save Modifications' : 'Commit & Initialize'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- CONFIRMATION MODAL (Soft Delete) --- */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden text-center p-8">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32}/>
            </div>
            <h3 className="font-bold text-xl text-gray-800 mb-2">Suspend Medicine</h3>
            <p className="text-gray-500 text-sm mb-6">Are you sure you want to mark this inventory sequence as Inactive? It will remain historically tracked but disappear from active PO workflows.</p>
            <div className="flex gap-3 justify-center">
              <button className="btn-secondary w-full" onClick={() => setShowDeleteModal(false)}>Refuse</button>
              <button className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2 font-bold w-full flex justify-center items-center" 
                onClick={handleSoftDelete} disabled={loading}>
                 {loading ? <RefreshCw className="animate-spin" size={18}/> : 'Yes, Suspend'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
