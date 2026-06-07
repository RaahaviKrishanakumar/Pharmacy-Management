import { useEffect, useState } from 'react';

const emptyForm = {
  name: '',
  contactNumber: '',
  email: '',
  street: '',
  city: '',
  postalCode: ''
};

function SupplierForm({ onSubmit, editingSupplier, onCancelEdit }) {
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (editingSupplier) {
      setForm({
        name: editingSupplier.name || '',
        contactNumber: editingSupplier.contactNumber || '',
        email: editingSupplier.email || '',
        street: editingSupplier.address?.street || '',
        city: editingSupplier.address?.city || '',
        postalCode: editingSupplier.address?.postalCode || ''
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingSupplier]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!/^\d{10}$/.test(form.contactNumber.replace(/\s+/g, ''))) {
      newErrors.contactNumber = 'Contact number must be exactly 10 digits';
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid email address (must include @ and .)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: form.name.trim(),
      contactNumber: form.contactNumber.trim().replace(/\s+/g, ''),
      email: form.email.trim() || undefined,
      address: {
        street: form.street.trim() || undefined,
        city: form.city.trim() || undefined,
        postalCode: form.postalCode.trim() || undefined
      }
    });
  };

  const isEditing = Boolean(editingSupplier);

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 bg-white rounded-2xl shadow-lg p-4 border border-green-100"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Supplier Name<span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="w-full rounded-xl border-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="e.g. City Pharma Distributors"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Contact Number<span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            name="contactNumber"
            value={form.contactNumber}
            onChange={handleChange}
            required
            className={`w-full rounded-xl text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${errors.contactNumber ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
            placeholder="Exactly 10 digits"
          />
          {errors.contactNumber && <p className="text-[10px] text-red-500 mt-1 font-bold">{errors.contactNumber}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className={`w-full rounded-xl text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200'}`}
            placeholder="contact@pharma.lk"
          />
          {errors.email && <p className="text-[10px] text-red-500 mt-1 font-bold">{errors.email}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Street
          </label>
          <input
            type="text"
            name="street"
            value={form.street}
            onChange={handleChange}
            className="w-full rounded-xl border-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="No 21, Main Street"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            City
          </label>
          <input
            type="text"
            name="city"
            value={form.city}
            onChange={handleChange}
            className="w-full rounded-xl border-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Colombo"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Postal Code
          </label>
          <input
            type="text"
            name="postalCode"
            value={form.postalCode}
            onChange={handleChange}
            className="w-full rounded-xl border-gray-200 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="00100"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-1">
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
          {isEditing ? 'Update Supplier' : 'Add Supplier'}
        </button>
      </div>
    </form>
  );
}

export default SupplierForm;

