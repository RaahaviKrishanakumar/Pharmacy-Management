import axios from 'axios';

// Base URL for API - use proxy in dev (vite config) or set full URL for production
const API_BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Medicines CRUD
export const getMedicines = () => api.get('/medicines');
export const checkMedicineNameDuplicate = (name) =>
  api.get('/medicines/name-duplicate-check', { params: { name } });
export const addMedicine = (data) => api.post('/medicines', data);
export const updateMedicine = (id, data) => api.put(`/medicines/${id}`, data);
export const deleteMedicine = (id) => api.delete(`/medicines/${id}`);

// Expiry alerts
export const getExpiryAlerts = () => api.get('/medicines/expiry-alert');

export default api;
