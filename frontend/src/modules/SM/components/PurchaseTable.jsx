import StatusBadge from './common/StatusBadge.jsx';

function PurchaseTable({
  purchases,
  onEdit,
  onDelete,
  onSelect,
  selectedPurchaseId
}) {
  const totalAmount = purchases.reduce(
    (sum, p) => sum + (Number(p.totalCost) || 0),
    0
  );

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-4 mt-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <h3 className="text-sm font-semibold text-gray-800">
          Purchase Orders
        </h3>
        <div className="text-xs text-gray-600">
          Total spent:{' '}
          <span className="font-semibold text-green-700">
            Rs. {totalAmount.toFixed(2)}
          </span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-gray-500 border-b">
              <th className="py-2 pr-3">Supplier</th>
              <th className="py-2 px-3 hidden sm:table-cell">Date</th>
              <th className="py-2 px-3">Total</th>
              <th className="py-2 px-3">Status</th>
              <th className="py-2 pl-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchases.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="text-center text-xs text-gray-500 py-6"
                >
                  No purchases recorded yet.
                </td>
              </tr>
            ) : (
              purchases.map((purchase) => {
                const isSelected = selectedPurchaseId === purchase._id;
                return (
                  <tr
                    key={purchase._id}
                    className={`border-b last:border-0 hover:bg-green-50/40 transition ${
                      isSelected ? 'bg-green-50/80' : ''
                    }`}
                  >
                    <td className="py-2 pr-3 font-medium text-gray-900">
                      {purchase.supplier?.name || 'Unknown supplier'}
                    </td>
                    <td className="py-2 px-3 hidden sm:table-cell text-gray-600">
                      {purchase.purchaseDate
                        ? new Date(purchase.purchaseDate).toLocaleDateString()
                        : '-'}
                    </td>
                    <td className="py-2 px-3 text-gray-800">
                      Rs. {Number(purchase.totalCost || 0).toFixed(2)}
                    </td>
                    <td className="py-2 px-3">
                      <StatusBadge status={purchase.deliveryStatus} />
                    </td>
                    <td className="py-2 pl-3 text-right space-x-2">
                      <button
                        onClick={() => onSelect(purchase)}
                        className="inline-flex items-center px-2.5 py-1 text-xs rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => onEdit(purchase)}
                        className="inline-flex items-center px-2.5 py-1 text-xs rounded-xl border border-green-600 text-green-700 hover:bg-green-600 hover:text-white transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => onDelete(purchase)}
                        className="inline-flex items-center px-2.5 py-1 text-xs rounded-xl border border-red-500 text-red-600 hover:bg-red-500 hover:text-white transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default PurchaseTable;

