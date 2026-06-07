import { useState, useEffect } from 'react';
import { addMedicine, checkMedicineNameDuplicate, updateMedicine } from '../services/api';
import './AddMedicineForm.css';

/**
 * AddMedicineForm - Handles both adding new medicine and updating existing.
 * Uses controlled inputs and shows duplicate warning from API response.
 */
export default function AddMedicineForm({ medicineToEdit, onSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    medicineId: '',
    name: '',
    category: '',
    dosageStrength: '',
    manufacturer: '',
    supplier: '',
    quantity: '',
    price: '',
    expiryDate: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [nameDuplicateInfo, setNameDuplicateInfo] = useState(null);

  const isEditMode = Boolean(medicineToEdit?._id);

  useEffect(() => {
    if (medicineToEdit) {
      const d = new Date(medicineToEdit.expiryDate);
      const dateStr = d.toISOString().slice(0, 10);
      setFormData({
        medicineId: medicineToEdit.medicineId || '',
        name: medicineToEdit.name || '',
        category: medicineToEdit.category || '',
        dosageStrength: medicineToEdit.dosageStrength || '',
        manufacturer: medicineToEdit.manufacturer || '',
        supplier: medicineToEdit.supplier || '',
        quantity: String(medicineToEdit.quantity ?? ''),
        price: String(medicineToEdit.price ?? ''),
        expiryDate: dateStr,
      });
    } else {
      setFormData({
        medicineId: '',
        name: '',
        category: '',
        dosageStrength: '',
        manufacturer: '',
        supplier: '',
        quantity: '',
        price: '',
        expiryDate: '',
      });
    }
    setError('');
    setDuplicateWarning(null);
    setNameDuplicateInfo(null);
  }, [medicineToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
    setDuplicateWarning(null);
    if (name === 'name') {
      setNameDuplicateInfo(null);
    }
  };

  useEffect(() => {
    let active = true;

    const checkName = async () => {
      const trimmed = formData.name.trim();
      if (!trimmed) {
        if (active) setNameDuplicateInfo(null);
        return;
      }
      try {
        const res = await checkMedicineNameDuplicate(trimmed);
        if (!active) return;
        if (res.data?.isDuplicate) {
          setNameDuplicateInfo({
            similarity: res.data.similarity,
            matchedName: res.data.matchedName,
          });
        } else {
          setNameDuplicateInfo(null);
        }
      } catch {
        if (active) setNameDuplicateInfo(null);
      }
    };

    // simple debounce
    const timeoutId = setTimeout(checkName, 400);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [formData.name]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setDuplicateWarning(null);
    if (!formData.medicineId.trim()) {
      setError('Medicine ID is required.');
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.category ||
      !formData.dosageStrength.trim() ||
      formData.quantity === '' ||
      formData.price === '' ||
      !formData.expiryDate
    ) {
      setError('Please fill all required fields.');
      return;
    }

    const qty = Number(formData.quantity);
    const price = Number(formData.price);
    if (!Number.isFinite(qty) || qty < 0) {
      setError('Quantity must be a valid number (>= 0).');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError('Price must be a valid number (>= 0).');
      return;
    }

    const expiry = new Date(formData.expiryDate);
    if (Number.isNaN(expiry.getTime())) {
      setError('Expiry date must be valid.');
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiry.setHours(0, 0, 0, 0);
    if (expiry < today) {
      setError('Cannot add an expired medicine.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        medicineId: formData.medicineId,
        name: formData.name.trim(),
        category: formData.category,
        dosageStrength: formData.dosageStrength.trim(),
        manufacturer: formData.manufacturer.trim(),
        supplier: formData.supplier.trim(),
        quantity: qty,
        price,
        expiryDate: formData.expiryDate,
      };

      if (isEditMode) {
        await updateMedicine(medicineToEdit._id, {
          // medicineId is immutable on backend
          name: payload.name,
          category: payload.category,
          dosageStrength: payload.dosageStrength,
          manufacturer: payload.manufacturer,
          supplier: payload.supplier,
          quantity: payload.quantity,
          price: payload.price,
          expiryDate: payload.expiryDate,
        });
      } else {
        await addMedicine(payload);
      }
      onSuccess?.();
      setFormData({
        medicineId: '',
        name: '',
        category: '',
        dosageStrength: '',
        manufacturer: '',
        supplier: '',
        quantity: '',
        price: '',
        expiryDate: '',
      });
      if (onCancel) onCancel();
    } catch (err) {
      const res = err.response?.data;
      if (res?.warning) {
        setDuplicateWarning({
          message: res.warning,
          medicineId: res.medicineId,
        });
      } else {
        setError(res?.error || 'Request failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-card">
      <h2 className="form-title">{isEditMode ? 'Update Medicine' : 'Add Medicine'}</h2>
      <form onSubmit={handleSubmit} className="medicine-form">
        <div className="form-group">
          <label htmlFor="medicineId">Medicine ID</label>
          <input
            id="medicineId"
            name="medicineId"
            type="text"
            value={formData.medicineId}
            onChange={handleChange}
            placeholder="Enter unique ID (e.g. MED00001)"
            required
            disabled={isEditMode}
          />
        </div>
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Paracetamol 500mg"
            required
          />
          {nameDuplicateInfo && (
            <p className="duplicate-hint">
              Possible duplicate name: &quot;{nameDuplicateInfo.matchedName}&quot; (
              {nameDuplicateInfo.similarity}% similar)
            </p>
          )}
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="" disabled>
                Select category
              </option>
              <option value="Tablet">Tablet</option>
              <option value="Syrup">Syrup</option>
              <option value="Injection">Injection</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="dosageStrength">Dosage / Strength</label>
            <input
              id="dosageStrength"
              name="dosageStrength"
              type="text"
              value={formData.dosageStrength}
              onChange={handleChange}
              placeholder="e.g. 500mg / 5ml"
              required
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="manufacturer">Manufacturer</label>
            <input
              id="manufacturer"
              name="manufacturer"
              type="text"
              value={formData.manufacturer}
              onChange={handleChange}
              placeholder="Optional"
            />
          </div>
          <div className="form-group">
            <label htmlFor="supplier">Supplier</label>
            <input
              id="supplier"
              name="supplier"
              type="text"
              value={formData.supplier}
              onChange={handleChange}
              placeholder="Optional"
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="0"
              value={formData.quantity}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="price">Price(Rs.)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="expiryDate">Expiry Date</label>
          <input
            id="expiryDate"
            name="expiryDate"
            type="date"
            value={formData.expiryDate}
            onChange={handleChange}
            required
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        {duplicateWarning && (
          <div className="duplicate-warning-popup" role="alert">
            <strong>⚠️ {duplicateWarning.message}</strong>
            {duplicateWarning.medicineId && <p>Medicine ID: &quot;{duplicateWarning.medicineId}&quot;</p>}
          </div>
        )}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : isEditMode ? 'Update' : 'Add Medicine'}
          </button>
          {isEditMode && (
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
