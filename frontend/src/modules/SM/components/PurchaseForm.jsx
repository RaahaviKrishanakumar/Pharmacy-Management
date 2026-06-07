import { useEffect, useMemo, useState } from 'react';

const emptyItem = { medicineName: '', quantity: 1, costPrice: 0 };

function PurchaseForm({
  suppliers,
  onSubmit,
  editingPurchase,
  onCancelEdit
}) {
  const [supplierId, setSupplierId] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState('Pending');
  const [items, setItems] = useState([emptyItem]);

  useEffect(() => {
    if (editingPurchase) {
      setSupplierId(editingPurchase.supplier?._id || editingPurchase.supplier);
      setPurchaseDate(
        editingPurchase.purchaseDate
          ? editingPurchase.purchaseDate.slice(0, 10)
          : ''
      );
      setDeliveryStatus(editingPurchase.deliveryStatus || 'Pending');
      setItems(
        editingPurchase.items?.length
          ? editingPurchase.items.map((it) => ({
              medicineName: it.medicineName,
              quantity: it.quantity,
              costPrice: it.costPrice
            }))
          : [emptyItem]
      );
    } else {
      setSupplierId('');
      setPurchaseDate('');
      setDeliveryStatus('Pending');
      setItems([emptyItem]);
    }
  }, [editingPurchase]);

  const handleItemChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index
          ? {
              ...item,
              [field]:
                field === 'quantity' || field === 'costPrice'
                  ? Number(value) || 0
                  : value
            }
          : item
      )
    );
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, emptyItem]);
  };

  const handleRemoveItem = (index) => {
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const totalCost = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.costPrice) || 0),
        0
      ),
    [items]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate items
    const cleanedItems = items.map(it => ({
      ...it,
      medicineName: it.medicineName.trim()
    })).filter(it => it.medicineName !== '');

    if (cleanedItems.length === 0) {
      return alert('At least one valid purchase item (with name) is required');
    }

    if (cleanedItems.some(it => it.quantity <= 0)) {
       return alert('Quantity must be greater than zero for all items');
    }

    if (!supplierId) {
      return alert('Please select a supplier');
    }

    onSubmit({
      supplier: supplierId,
      purchaseDate,
      deliveryStatus,
      items: cleanedItems
    });
  };

  const isEditing = Boolean(editingPurchase);

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 bg-white rounded-2xl shadow-lg p-4 border border-green-100"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Supplier<span className="text-red-500">*</span>
          </label>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            required
            className="w-full rounded-xl border-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="">Select supplier</option>
            {suppliers.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Purchase Date<span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
            required
            className="w-full rounded-xl border-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Delivery Status
          </label>
          <select
            value={deliveryStatus}
            onChange={(e) => setDeliveryStatus(e.target.value)}
            className="w-full rounded-xl border-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
          >
            <option value="Pending">Pending</option>
            <option value="Delivered">Delivered</option>
          </select>
        </div>
      </div>

      <div className="border border-dashed border-green-200 rounded-2xl p-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-semibold text-gray-700">
            Purchase Items
          </h4>
          <button
            type="button"
            onClick={handleAddItem}
            className="px-3 py-1 text-xs rounded-xl bg-green-600 text-white hover:bg-green-700 shadow-md"
          >
            + Add Item
          </button>
        </div>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {items.map((item, index) => {
            const subtotal =
              (Number(item.quantity) || 0) * (Number(item.costPrice) || 0);
            return (
              <div
                key={index}
                className="grid grid-cols-12 gap-2 items-center bg-green-50 rounded-xl px-2 py-2"
              >
                <div className="col-span-5">
                  <input
                    type="text"
                    placeholder="Medicine name"
                    value={item.medicineName}
                    onChange={(e) =>
                      handleItemChange(index, 'medicineName', e.target.value)
                    }
                    required
                    className="w-full rounded-xl border-gray-200 text-xs px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      handleItemChange(index, 'quantity', e.target.value)
                    }
                    required
                    className="w-full rounded-xl border-gray-200 text-xs px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Qty"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.costPrice}
                    onChange={(e) =>
                      handleItemChange(index, 'costPrice', e.target.value)
                    }
                    required
                    className="w-full rounded-xl border-gray-200 text-xs px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Cost"
                  />
                </div>
                <div className="col-span-2 text-right text-xs font-semibold text-green-700">
                  Rs. {subtotal.toFixed(2)}
                </div>
                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="text-[11px] text-red-500 hover:text-red-700"
                    disabled={items.length === 1}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <div className="text-xs text-gray-500">
          Total purchase amount:{' '}
          <span className="font-semibold text-green-700">
            Rs. {totalCost.toFixed(2)}
          </span>
        </div>
        <div className="flex gap-2">
          {isEditing && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-3 py-2 text-xs rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="px-4 py-2 text-xs sm:text-sm rounded-xl bg-green-600 text-white hover:bg-green-700 shadow-md"
          >
            {isEditing ? 'Update Purchase' : 'Create Purchase'}
          </button>
        </div>
      </div>
    </form>
  );
}

export default PurchaseForm;

