import { useEffect, useRef, useState } from 'react';
import { getMedicines, getExpiryAlerts } from '../services/api';
import AddMedicineForm from '../components/AddMedicineForm';
import MedicineTable from '../components/MedicineTable';
import ExpiryAlertBanner from '../components/ExpiryAlertBanner';
import './Dashboard.css';

/**
 * Dashboard - Main page: expiry banner, add form, and medicine table.
 * Builds a map of medicine id -> expiry status for table row highlighting.
 */
export default function Dashboard({ initialSection }) {
  const [medicines, setMedicines] = useState([]);
  const [expiryData, setExpiryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const alertsRef = useRef(null);
  const formRef = useRef(null);
  const tableRef = useRef(null);

  const fetchMedicines = async () => {
    try {
      const res = await getMedicines();
      setMedicines(res.data || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load medicines');
    }
  };

  const fetchExpiryAlerts = async () => {
    try {
      const res = await getExpiryAlerts();
      setExpiryData(res.data);
    } catch (err) {
      console.error('Expiry alerts failed', err);
      setExpiryData({ expired: [], expiringWithin30Days: [], summary: {} });
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      await Promise.all([fetchMedicines(), fetchExpiryAlerts()]);
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    if (!initialSection) return;
    const map = {
      alerts: alertsRef,
      form: formRef,
      table: tableRef,
    };
    const targetRef = map[initialSection];
    if (targetRef?.current) {
      targetRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [initialSection, loading]);

  // Map medicine _id -> 'expired' | 'high' | 'medium' for table row styling
  const expiryAlertMap = {};
  if (expiryData) {
    (expiryData.expired || []).forEach((m) => (expiryAlertMap[m._id] = 'expired'));
    (expiryData.expiringWithin30Days || []).forEach((m) => (expiryAlertMap[m._id] = m.riskLevel === 'High Risk' ? 'high' : 'medium'));
  }

  const handleFormSuccess = () => {
    fetchMedicines();
    fetchExpiryAlerts();
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div ref={alertsRef}>
        <ExpiryAlertBanner data={expiryData} />
      </div>
      {error && <p className="dashboard-error">{error}</p>}
      <div ref={formRef}>
        <AddMedicineForm onSuccess={handleFormSuccess} />
      </div>
      <div ref={tableRef}>
        <MedicineTable
          medicines={medicines}
          refreshList={() => {
            fetchMedicines();
            fetchExpiryAlerts();
          }}
          expiryAlertMap={expiryAlertMap}
        />
      </div>
    </div>
  );
}
