import { useEffect, useState } from 'react';
import SupplierForm from '../components/SupplierForm.jsx';
import SupplierTable from '../components/SupplierTable.jsx';
import PurchaseForm from '../components/PurchaseForm.jsx';
import PurchaseTable from '../components/PurchaseTable.jsx';
import Spinner from '../components/common/Spinner.jsx';
import Toast from '../components/common/Toast.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import { supplierApi, purchaseApi } from '../services/api.js';

function SupplierPurchasePage() {
  const [suppliers, setSuppliers] = useState([]);
  const [purchases, setPurchases] = useState([]);

  const [loadingSuppliers, setLoadingSuppliers] = useState(false);
  const [loadingPurchases, setLoadingPurchases] = useState(false);

  const [editingSupplier, setEditingSupplier] = useState(null);
  const [editingPurchase, setEditingPurchase] = useState(null);
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  const [supplierSearch, setSupplierSearch] = useState('');

  const [toast, setToast] = useState({ message: '', type: 'success' });

  const [confirmState, setConfirmState] = useState({
    open: false,
    entity: null,
    type: null // 'supplier' | 'purchase'
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type }), 3000);
  };

  const loadSuppliers = async (search) => {
    try {
      setLoadingSuppliers(true);
      const params = search ? { search } : undefined;
      const res = await supplierApi.getAll(params);
      setSuppliers(res.data.data || []);
    } catch (error) {
      console.error(error);
      showToast('Failed to load suppliers', 'error');
    } finally {
      setLoadingSuppliers(false);
    }
  };

  const loadPurchases = async () => {
    try {
      setLoadingPurchases(true);
      const res = await purchaseApi.getAll();
      setPurchases(res.data.data || []);
    } catch (error) {
      console.error(error);
      showToast('Failed to load purchases', 'error');
    } finally {
      setLoadingPurchases(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
    loadPurchases();
  }, []);

  const handleSupplierSubmit = async (payload) => {
    try {
      if (editingSupplier) {
        await supplierApi.update(editingSupplier._id, payload);
        showToast('Supplier updated successfully');
      } else {
        await supplierApi.create(payload);
        showToast('Supplier added successfully');
      }
      setEditingSupplier(null);
      loadSuppliers(supplierSearch);
    } catch (error) {
      console.error(error);
      const msg =
        error.response?.data?.message || 'Failed to save supplier details';
      showToast(msg, 'error');
    }
  };

  const handlePurchaseSubmit = async (payload) => {
    try {
      if (editingPurchase) {
        await purchaseApi.update(editingPurchase._id, payload);
        showToast('Purchase updated successfully');
      } else {
        await purchaseApi.create(payload);
        showToast('Purchase created successfully');
      }
      setEditingPurchase(null);
      loadPurchases();
    } catch (error) {
      console.error(error);
      const msg =
        error.response?.data?.message || 'Failed to save purchase details';
      showToast(msg, 'error');
    }
  };

  const confirmDelete = (entity, type) => {
    setConfirmState({ open: true, entity, type });
  };

  const handleConfirmDelete = async () => {
    const { entity, type } = confirmState;
    if (!entity || !type) return;

    try {
      if (type === 'supplier') {
        await supplierApi.remove(entity._id);
        showToast('Supplier deleted successfully');
        loadSuppliers(supplierSearch);
      } else if (type === 'purchase') {
        await purchaseApi.remove(entity._id);
        showToast('Purchase deleted successfully');
        loadPurchases();
      }
    } catch (error) {
      console.error(error);
      const msg =
        error.response?.data?.message || 'Failed to delete record. Check relations.';
      showToast(msg, 'error');
    } finally {
      setConfirmState({ open: false, entity: null, type: null });
    }
  };

  const handleCancelDelete = () => {
    setConfirmState({ open: false, entity: null, type: null });
  };

  const handleSelectPurchase = (purchase) => {
    setSelectedPurchase((prev) =>
      prev && prev._id === purchase._id ? null : purchase
    );
  };

  return (
    <div className="space-y-6">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />

      <ConfirmDialog
        open={confirmState.open}
        title="Confirm Delete"
        message="Are you sure you want to delete this record? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-sm font-semibold text-gray-800 mb-2">
            Supplier Management
          </h2>
          <SupplierForm
            onSubmit={handleSupplierSubmit}
            editingSupplier={editingSupplier}
            onCancelEdit={() => setEditingSupplier(null)}
          />
          {loadingSuppliers ? (
            <Spinner />
          ) : (
            <SupplierTable
              suppliers={suppliers}
              onEdit={setEditingSupplier}
              onDelete={(s) => confirmDelete(s, 'supplier')}
              searchTerm={supplierSearch}
              onSearch={(value) => {
                setSupplierSearch(value);
                loadSuppliers(value);
              }}
            />
          )}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-800 mb-2">
            Purchase Management
          </h2>
          <PurchaseForm
            suppliers={suppliers}
            onSubmit={handlePurchaseSubmit}
            editingPurchase={editingPurchase}
            onCancelEdit={() => setEditingPurchase(null)}
          />
          {loadingPurchases ? (
            <Spinner />
          ) : (
            <PurchaseTable
              purchases={purchases}
              onEdit={setEditingPurchase}
              onDelete={(p) => confirmDelete(p, 'purchase')}
              onSelect={handleSelectPurchase}
              selectedPurchaseId={selectedPurchase?._id}
            />
          )}
        </div>
      </section>

      {selectedPurchase && (
        <section className="bg-white rounded-2xl shadow-lg border border-green-100 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-800">
              Purchase Details
            </h3>
            <button
              onClick={() => setSelectedPurchase(null)}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm mb-4">
            <div>
              <p className="text-xs text-gray-500">Supplier</p>
              <p className="font-medium text-gray-800">
                {selectedPurchase.supplier?.name}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Purchase Date</p>
              <p className="font-medium text-gray-800">
                {selectedPurchase.purchaseDate
                  ? new Date(
                      selectedPurchase.purchaseDate
                    ).toLocaleDateString()
                  : '-'}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Cost</p>
              <p className="font-medium text-green-700">
                Rs. {Number(selectedPurchase.totalCost || 0).toFixed(2)}
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="text-left uppercase text-gray-500 border-b">
                  <th className="py-2 pr-3">Medicine</th>
                  <th className="py-2 px-3">Qty</th>
                  <th className="py-2 px-3">Cost</th>
                  <th className="py-2 px-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selectedPurchase.items?.map((item, idx) => (
                  <tr key={idx} className="border-b last:border-0">
                    <td className="py-2 pr-3 text-gray-800">
                      {item.medicineName}
                    </td>
                    <td className="py-2 px-3 text-gray-700">
                      {item.quantity}
                    </td>
                    <td className="py-2 px-3 text-gray-700">
                      Rs. {Number(item.costPrice || 0).toFixed(2)}
                    </td>
                    <td className="py-2 px-3 text-right text-gray-900">
                      Rs. {Number(item.subtotal || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default SupplierPurchasePage;

