import { useState } from 'react';
import { deleteMedicine } from '../services/api';
import AddMedicineForm from './AddMedicineForm';
import './MedicineTable.css';

/**
 * MedicineTable - Displays all medicines in a table.
 * Highlights expired (red) and expiring soon (yellow). Supports edit and delete.
 */
export default function MedicineTable({ medicines, refreshList, expiryAlertMap }) {
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // expiryAlertMap: { [medicineId]: 'expired' | 'high' | 'medium' } for row styling
  const getRowClass = (med) => {
    const status = expiryAlertMap?.[med._id];
    if (status === 'expired') return 'row-expired';
    if (status === 'high' || status === 'medium') return 'row-expiring-soon';
    return '';
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    setDeletingId(id);
    try {
      await deleteMedicine(id);
      refreshList?.();
      setEditingId(null);
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const handleEditSuccess = () => {
    setEditingId(null);
    refreshList?.();
  };

  return (
    <div className="table-card">
      <h2 className="table-title">Medicine Stock</h2>
      <div className="table-wrapper">
        <table className="medicine-table">
          <thead>
            <tr>
              <th>Medicine ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Strength</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Expiry Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {medicines.length === 0 ? (
              <tr>
                <td colSpan={8} className="empty-cell">
                  No medicines yet. Add one using the form above.
                </td>
              </tr>
            ) : (
              medicines.map((med) => (
                <tr key={med._id} className={getRowClass(med)}>
                  {editingId === med._id ? (
                    <td colSpan={8} className="edit-cell">
                      <AddMedicineForm
                        medicineToEdit={med}
                        onSuccess={handleEditSuccess}
                        onCancel={() => setEditingId(null)}
                      />
                    </td>
                  ) : (
                    <>
                      <td>{med.medicineId || '-'}</td>
                      <td>{med.name}</td>
                      <td>{med.category || '-'}</td>
                      <td>{med.dosageStrength || '-'}</td>
                      <td>{med.quantity}</td>
                      <td>{Number(med.price).toFixed(2)}</td>
                      <td>{formatDate(med.expiryDate)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-table btn-edit"
                          onClick={() => setEditingId(med._id)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-table btn-delete"
                          onClick={() => handleDelete(med._id)}
                          disabled={deletingId === med._id}
                        >
                          {deletingId === med._id ? '...' : 'Delete'}
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
