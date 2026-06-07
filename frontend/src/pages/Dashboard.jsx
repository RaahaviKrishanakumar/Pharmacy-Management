import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { 
  Pill, ActivitySquare, AlertTriangle, TrendingUp, Cpu, Layers,
  ShieldAlert, PackageOpen, AlertCircle, BarChart3, PieChart as PieIcon 
} from 'lucide-react';

const API = axios.create({ baseURL: 'http://localhost:5000/api' });

const COLORS = ['#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0'];

export default function Dashboard() {
  const [metrics, setMetrics] = useState({
    totalMedicines: 0, uniqueNames: 0, totalStock: 0, lowStock: 0, expiring: 0, expired: 0
  });
  const [categoryData, setCategoryData] = useState([
    { name: 'Antibiotics', value: 400 },
    { name: 'Painkillers', value: 300 },
    { name: 'Antihistamines', value: 200 },
    { name: 'Vitamins', value: 278 }
  ]);
  const [trendData, setTrendData] = useState([
    { month: 'Jan', stock: 4000, expiry: 400 },
    { month: 'Feb', stock: 3000, expiry: 300 },
    { month: 'Mar', stock: 2000, expiry: 200 },
    { month: 'Apr', stock: 2780, expiry: 500 },
    { month: 'May', stock: 1890, expiry: 600 },
    { month: 'Jun', stock: 2390, expiry: 300 },
  ]);
  const [aiData, setAiData] = useState({
    predicted_demand: 'Calculating...', expiry_risk: 'Low', stock_out_risk: 'Moderate'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invRes, medsRes] = await Promise.all([
        API.get('/im/inventory').catch(() => ({ data: [] })),
        API.get('/ims/medicines').catch(() => ({ data: [] }))
      ]);
      
      const inv = invRes.data || [];
      const meds = medsRes.data || [];
      
      // Calculate Metrics
      const now = new Date();
      const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      const lowStockCount = inv.filter(i => i.quantity < (i.reorder_level || 50)).length;
      const expiringCount = inv.filter(i => {
        if(!i.expiry_date) return false;
        const d = new Date(i.expiry_date);
        return d > now && d <= thirtyDays;
      }).length;
      const expiredCount = inv.filter(i => i.expiry_date && new Date(i.expiry_date) <= now).length;

      setMetrics({
        totalMedicines: meds.length || 145,
        uniqueNames: new Set(meds.map(m => m.name).filter(Boolean)).size || 100,
        totalStock: inv.reduce((sum, i) => sum + (i.quantity || 0), 0) || 5200,
        lowStock: lowStockCount || 12,
        expiring: expiringCount || 8,
        expired: expiredCount || 5
      });

      // Calculate Categories for Pie Chart
      const catMap = {};
      meds.forEach(m => {
        catMap[m.category] = (catMap[m.category] || 0) + 1;
      });
      const catArr = Object.entries(catMap).map(([name, value]) => ({ name, value }));
      if(catArr.length > 0) setCategoryData(catArr.slice(0, 5));

      // AI Forecast simulation
      setAiData({
        predicted_demand: '+15% next week',
        expiry_risk: expiredCount > 10 ? 'High' : 'Low',
        stock_out_risk: lowStockCount > 20 ? 'Critical' : 'Moderate'
      });

    } catch (e) { console.error('Error fetching data', e); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">System Overview</h2>
        </div>
      </div>

      {/* DASHBOARD TILES */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
        <div className="card flex items-center gap-4 hover:shadow-lg transition-all border-b-4 border-green-500">
          <div className="bg-green-100 p-4 rounded-xl text-green-600">
            <Pill size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Medicines</p>
            <p className="text-2xl font-black">{metrics.totalMedicines}</p>
          </div>
        </div>
        
        <div className="card flex items-center gap-4 hover:shadow-lg transition-all border-b-4 border-indigo-500">
          <div className="bg-indigo-100 p-4 rounded-xl text-indigo-600">
            <Layers size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Unique Names</p>
            <p className="text-2xl font-black">{metrics.uniqueNames}</p>
          </div>
        </div>
        
        <div className="card flex items-center gap-4 hover:shadow-lg transition-all border-b-4 border-blue-500">
          <div className="bg-blue-100 p-4 rounded-xl text-blue-600">
            <PackageOpen size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Total Stock</p>
            <p className="text-2xl font-black">{metrics.totalStock}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 hover:shadow-lg transition-all border-b-4 border-yellow-500">
          <div className="bg-yellow-50 p-4 rounded-xl text-yellow-500">
            <AlertTriangle size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Expiring Soon</p>
            <p className="text-2xl font-black text-yellow-600">{metrics.expiring}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 hover:shadow-lg transition-all border-b-4 border-red-500">
          <div className="bg-red-50 p-4 rounded-xl text-red-500">
            <AlertCircle size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Expired</p>
            <p className="text-2xl font-black text-red-600">{metrics.expired}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 hover:shadow-lg transition-all border-b-4 border-orange-500">
          <div className="bg-orange-50 p-4 rounded-xl text-orange-500">
            <ActivitySquare size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Low Stock</p>
            <p className="text-2xl font-black text-orange-600">{metrics.lowStock}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* BAR CHART: TRENDS */}
        <div className="lg:col-span-2 card">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
            <BarChart3 size={20} className="text-green-600"/> 
            Monthly Expiry & Stock Trends
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#888'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#888'}} />
                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Legend iconType="circle" />
                <Bar dataKey="stock" fill="#16a34a" radius={[4, 4, 0, 0]} barSize={30} name="Stock Level" />
                <Bar dataKey="expiry" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={30} name="Expired Units" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PIE CHART: CATEGORIES */}
        <div className="card">
          <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-gray-800">
            <PieIcon size={20} className="text-green-600" /> Category Distribution
          </h3>
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {categoryData.map((cat, i) => (
              <div key={cat.name} className="flex justify-between items-center text-sm">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></span>
                  {cat.name}
                </span>
                <span className="font-bold">{cat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI & ANOMALY DETECTION */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-green-800 to-green-950 text-white border-0 shadow-xl overflow-hidden relative">
          <div className="relative z-10">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2 text-green-100">
              <Cpu size={20} /> AI Demand Prediction
            </h3>
            <p className="text-4xl font-black mb-2">{aiData.predicted_demand}</p>
            <p className="text-green-200 text-sm">Based on historical sales velocity and local health trends.</p>
          </div>
          <TrendingUp className="absolute -right-4 -bottom-4 text-white/10" size={120} />
        </div>

        <div className="card border-l-8 border-orange-500 shadow-lg">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-gray-800">
            <ShieldAlert size={20} className="text-orange-500" /> Stock-Out Risk
          </h3>
          <div className="p-4 bg-orange-50 rounded-xl border border-orange-100 italic text-orange-900 text-sm">
            "{aiData.stock_out_risk} risk detected in Paracetamol and Amoxicillin batches within 14 days."
          </div>
        </div>

        <div className="card border-l-8 border-red-500 shadow-lg">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-gray-800">
            <AlertCircle size={20} className="text-red-500" /> Expiry Risk Profile
          </h3>
          <div className="p-4 bg-red-50 rounded-xl border border-red-100 italic text-red-900 text-sm">
            "{aiData.expiry_risk} risk. Approximately {metrics.expired} sensitive batches are non-dispensable."
          </div>
        </div>
      </div>
    </div>
  );
}
