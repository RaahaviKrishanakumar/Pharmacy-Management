function SupplierTable({ suppliers, onEdit, onDelete, searchTerm, onSearch }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-4 mt-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
        <h3 className="text-sm font-semibold text-gray-800">Suppliers</h3>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search by supplier name..."
          className="w-full sm:w-64 rounded-xl border-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-gray-500 border-b">
              <th className="py-2 pr-3">Name</th>
              <th className="py-2 px-3">Contact</th>
              <th className="py-2 px-3 hidden sm:table-cell">Email</th>
              <th className="py-2 px-3 hidden md:table-cell">Address</th>
              <th className="py-2 pl-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="text-center text-xs text-gray-500 py-6"
                >
                  No suppliers found. Add your first supplier to get started.
                </td>
              </tr>
            ) : (
              suppliers.map((supplier) => (
                <tr
                  key={supplier._id}
                  className="border-b last:border-0 hover:bg-green-50/40 transition"
                >
                  <td className="py-2 pr-3 font-medium text-gray-900">
                    {supplier.name}
                  </td>
                  <td className="py-2 px-3 text-gray-700">
                    {supplier.contactNumber}
                  </td>
                  <td className="py-2 px-3 hidden sm:table-cell text-gray-600">
                    {supplier.email || '-'}
                  </td>
                  <td className="py-2 px-3 hidden md:table-cell text-gray-600">
                    {supplier.address
                      ? [
                          supplier.address.street,
                          supplier.address.city,
                          supplier.address.postalCode
                        ]
                          .filter(Boolean)
                          .join(', ')
                      : '-'}
                  </td>
                  <td className="py-2 pl-3 text-right space-x-2">
                    <button
                      onClick={() => onEdit(supplier)}
                      className="inline-flex items-center px-2.5 py-1 text-xs rounded-xl border border-green-600 text-green-700 hover:bg-green-600 hover:text-white transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(supplier)}
                      className="inline-flex items-center px-2.5 py-1 text-xs rounded-xl border border-red-500 text-red-600 hover:bg-red-500 hover:text-white transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SupplierTable;

