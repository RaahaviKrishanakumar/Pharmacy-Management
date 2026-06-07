import React, { useState, useEffect } from 'react';
import {
  BrainCircuit, RefreshCw, Zap, Activity, Cpu, Search, Plus, X, BarChart2, Trash2
} from 'lucide-react';
import { toast } from 'react-toastify';

export default function AIPredictions() {
  const [aiLogs, setAiLogs] = useState([
    { id: 101, model: 'Demand Predictor v2', date: '2026-03-24', result: '+15% Paracetamol Demand', status: 'Active' },
    { id: 102, model: 'Expiry Risk Analyzer', date: '2026-02-15', result: '12 Batches at Risk', status: 'Outdated' }
  ]);
  const [aiStatusFilter, setAiStatusFilter] = useState('All');
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastForm, setForecastForm] = useState({ medicine: 'Panadol', months: 3, testMonths: 3 });
  const [medicineOptions, setMedicineOptions] = useState([]);
  const [medicineOptionsLoading, setMedicineOptionsLoading] = useState(false);
  const [forecastResult, setForecastResult] = useState(null);
  const [dashboardData, setDashboardData] = useState({
    totalMedicines: 0, lowStockCount: 0, unresolvedAlerts: 0
  });

  const API = 'http://localhost:5000/api/reports';

  const fetchDashboard = async () => {
    try {
      const res = await fetch(`${API}/dashboard`);
      const json = await res.json();
      if (json.success) {
        setDashboardData(json.data);
      }
    } catch (err) { console.error('Dashboard fetch error:', err); }
  };

  const fetchMedicineOptions = async () => {
    try {
      setMedicineOptionsLoading(true);
      const res = await fetch(`${API}/forecast/medicines`);
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setMedicineOptions(json.data);

        // If default value is unavailable, choose the first valid medicine option.
        setForecastForm((prev) => {
          if (!json.data.length || json.data.includes(prev.medicine)) {
            return prev;
          }
          return { ...prev, medicine: json.data[0] };
        });
      }
    } catch (err) {
      console.error('Medicine options fetch error:', err);
    } finally {
      setMedicineOptionsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchMedicineOptions();
  }, []);

  const runArimaForecast = async (e) => {
    e.preventDefault();
    const medicine = String(forecastForm.medicine || '').trim();
    const months = Math.max(1, Math.min(24, parseInt(forecastForm.months, 10) || 3));
    const testMonths = Math.max(1, Math.min(12, parseInt(forecastForm.testMonths, 10) || 3));

    if (!medicine) {
      toast.error('Please enter a medicine name.');
      return;
    }

    try {
      setForecastLoading(true);
      const url = `${API}/forecast?medicine=${encodeURIComponent(medicine)}&months=${months}&testMonths=${testMonths}`;
      const res = await fetch(url);
      const json = await res.json();

      if (!res.ok || !json.success) {
        setForecastResult(null);
        toast.error(json.error || 'Failed to run forecast.');
        return;
      }

      setForecastResult(json);
      toast.success('Forecast generated successfully.');
    } catch (err) {
      setForecastResult(null);
      toast.error('Failed to connect to forecast API.');
    } finally {
      setForecastLoading(false);
    }
  };

  const triggerAiPrediction = () => {
    toast.info('AI Models Crunching…');
    setTimeout(() => {
      toast.success('New AI Prediction record created.');
      setAiLogs(p => [{ id: Date.now(), model: 'Demand Predictor v3', date: new Date().toISOString().split('T')[0], result: 'Stable trend detected', status: 'Active' }, ...p]);
    }, 1000);
  };

  const purgeOutdatedPredictions = () => {
    setAiLogs(p => p.filter(a => a.status !== 'Outdated'));
    toast.success('Outdated prediction logs removed.');
  };

  const filteredAiLogs = aiLogs.filter(l => aiStatusFilter === 'All' || l.status === aiStatusFilter);

  const StatCard = ({ icon, label, value, sub, color = 'green' }) => {
    const colors = {
      green: { bg: 'bg-green-50', ring: 'ring-green-100', icon: 'text-green-600', val: 'text-green-700' },
      indigo: { bg: 'bg-indigo-50', ring: 'ring-indigo-100', icon: 'text-indigo-600', val: 'text-indigo-700' },
      orange: { bg: 'bg-orange-50', ring: 'ring-orange-100', icon: 'text-orange-500', val: 'text-orange-700' },
      gray: { bg: 'bg-gray-50', ring: 'ring-gray-100', icon: 'text-gray-500', val: 'text-gray-700' },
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

  const FilterPill = ({ label, count, active, onClick, color = 'green' }) => {
    const ac = { green: 'bg-green-600 text-white border-green-600' };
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

  return (
    <div className="space-y-6 min-w-0 overflow-hidden">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight text-left">AI Predictions</h2>
        <p className="text-sm text-gray-500 mt-0.5 text-left">Advanced machine learning models for demand forecasting and inventory optimization</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm text-left">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <div>
            <h3 className="font-semibold text-gray-900">ARIMA Medicine Forecast</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Runs the trained ARIMA model through backend API</p>
          </div>
          <div className="text-xs text-gray-500">Endpoint: /api/reports/forecast</div>
        </div>

        <form onSubmit={runArimaForecast} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Medicine Name</label>
            {medicineOptions.length > 0 ? (
              <select
                value={forecastForm.medicine}
                onChange={e => setForecastForm(prev => ({ ...prev, medicine: e.target.value }))}
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              >
                {medicineOptions.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={forecastForm.medicine}
                onChange={e => setForecastForm(prev => ({ ...prev, medicine: e.target.value }))}
                placeholder={medicineOptionsLoading ? 'Loading medicines...' : 'e.g. Paracetamol 500mg'}
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-800 placeholder-gray-400 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            )}
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Future Months</label>
            <input
              type="number"
              min="1"
              max="24"
              value={forecastForm.months}
              onChange={e => setForecastForm(prev => ({ ...prev, months: e.target.value }))}
              className="w-full h-10 px-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">Test Months</label>
            <input
              type="number"
              min="1"
              max="12"
              value={forecastForm.testMonths}
              onChange={e => setForecastForm(prev => ({ ...prev, testMonths: e.target.value }))}
              className="w-full h-10 px-3 text-sm rounded-lg border border-gray-200 bg-gray-50 text-gray-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-3 mt-1">
            <button
              type="submit"
              disabled={forecastLoading}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all"
            >
              <RefreshCw size={14} className={forecastLoading ? 'animate-spin' : ''} />
              {forecastLoading ? 'Running Forecast...' : 'Run ARIMA Forecast'}
            </button>
            {forecastResult && (
              <span className="text-xs text-gray-500">Model order: ({forecastResult.data?.arima_order?.join(', ') || '—'})</span>
            )}
          </div>
        </form>

        {forecastResult?.data && (
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-gray-200 p-4 bg-gray-50">
              <h4 className="text-sm font-semibold text-gray-800 mb-3">Model Metrics</h4>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-white border border-gray-200 py-3">
                  <div className="text-[11px] text-gray-500 uppercase tracking-wide">MAE</div>
                  <div className="text-lg font-bold text-gray-800 mt-0.5">{forecastResult.data.metrics?.mae ?? '—'}</div>
                </div>
                <div className="rounded-lg bg-white border border-gray-200 py-3">
                  <div className="text-[11px] text-gray-500 uppercase tracking-wide">RMSE</div>
                  <div className="text-lg font-bold text-gray-800 mt-0.5">{forecastResult.data.metrics?.rmse ?? '—'}</div>
                </div>
                <div className="rounded-lg bg-white border border-gray-200 py-3">
                  <div className="text-[11px] text-gray-500 uppercase tracking-wide">MAPE</div>
                  <div className="text-lg font-bold text-gray-800 mt-0.5">{forecastResult.data.metrics?.mape ?? '—'}</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 p-4 bg-gray-50">
              <h4 className="text-sm font-semibold text-gray-800 mb-3">Future Forecast</h4>
              <div className="space-y-2 max-h-44 overflow-auto pr-1">
                {(forecastResult.data.forecast || []).map((row) => (
                  <div key={row.month} className="flex items-center justify-between rounded-lg bg-white border border-gray-200 px-3 py-2 text-sm">
                    <span className="text-gray-600 font-medium">{row.month}</span>
                    <span className="text-green-700 font-semibold">{row.predicted_sales}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={<BrainCircuit size={18} />} label="Total Records" value={aiLogs.length} sub="in log" color="green" />
        <StatCard icon={<Activity size={18} />} label="Active Forecasts" value={aiLogs.filter(l => l.status === 'Active').length} sub="currently live" color="indigo" />
        <StatCard icon={<RefreshCw size={18} />} label="Outdated" value={aiLogs.filter(l => l.status === 'Outdated').length} sub="need refresh" color="gray" />
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-teal-100 bg-gradient-to-r from-teal-50/60 via-white to-slate-50/40 px-6 py-5 text-left">
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-teal-100/40 pointer-events-none" />
        <div className="absolute right-24 -bottom-6 w-24 h-24 rounded-full bg-teal-200/20 pointer-events-none" />
        <div className="relative flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-200/50 shrink-0">
              <BrainCircuit size={21} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Deep Learning Subsystem</h3>
              <p className="text-teal-600 text-sm mt-0.5">Generate new predictions or refresh existing inference models.</p>
            </div>
          </div>
          <button onClick={triggerAiPrediction}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-95 text-white text-sm font-semibold transition-all shadow-md shadow-teal-200/50 shrink-0">
            <RefreshCw size={14} /> Create AI Log Records
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {[['All', aiLogs.length], ['Active', aiLogs.filter(l => l.status === 'Active').length], ['Outdated', aiLogs.filter(l => l.status === 'Outdated').length]].map(([s, n]) => (
            <FilterPill key={s} label={s} count={n} active={aiStatusFilter === s} onClick={() => setAiStatusFilter(s)} />
          ))}
        </div>
        <button onClick={purgeOutdatedPredictions} className="text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-1.5">
          <Trash2 size={13} /> Purge Outdated
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden text-left">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              <th className="px-5 py-3.5">Log ID</th>
              <th className="px-5 py-3.5">Model</th>
              <th className="px-5 py-3.5">Inference Result</th>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredAiLogs.map(log => (
              <tr key={log.id} className="hover:bg-gray-50/60 transition-colors">
                <td className="px-5 py-4 font-mono text-xs text-gray-400">LOG-{log.id}</td>
                <td className="px-5 py-4 font-semibold text-gray-800">{log.model}</td>
                <td className="px-5 py-4">
                  <span className="inline-flex items-center gap-1.5 text-teal-700 font-medium text-sm">
                    <Zap size={13} className="text-teal-400 shrink-0" />{log.result}
                  </span>
                </td>
                <td className="px-5 py-4 text-gray-400 text-xs">{log.date}</td>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                        ${log.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${log.status === 'Active' ? 'bg-green-500' : 'bg-gray-400'}`} />
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
