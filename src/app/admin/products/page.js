'use client';

import { useEffect, useState } from 'react';
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminCategories,
  getAdminProducts,
  updateAdminProduct,
} from '@/services/admin.service';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '',
  image: '',
  category: '',
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          getAdminProducts({ page, limit: 10, search: appliedSearch }),
          getAdminCategories({ page: 1, limit: 50 }),
        ]);
        if (isMounted) {
          setProducts(prodRes?.items || []);
          setPagination(prodRes?.pagination || { page: 1, totalPages: 1, total: 0 });
          setCategories((catRes?.items || []).filter((c) => c.isActive));
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load products');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadData();
    return () => {
      isMounted = false;
    };
  }, [page, appliedSearch, reloadKey]);

  const handleEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      name: prod.name || '',
      description: prod.description || '',
      price: String(prod.price ?? ''),
      stock: String(prod.stock ?? ''),
      image: prod.image || '',
      category: typeof prod.category === 'object' ? prod.category?._id || '' : prod.category || '',
    });
    setError('');
    setSuccess('');
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const priceNum = Number(form.price);
    const stockNum = Number(form.stock);

    if (!form.name.trim() || !form.description.trim() || !form.image.trim() || !form.category) {
      setError('Name, description, image URL, and category are required.');
      return;
    }
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError('Price must be a non-negative number.');
      return;
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      setError('Stock must be a non-negative whole number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: priceNum,
        stock: stockNum,
        image: form.image.trim(),
        category: form.category,
      };

      if (editingId) {
        await updateAdminProduct(editingId, payload);
        setSuccess('Product updated successfully.');
      } else {
        await createAdminProduct(payload);
        setSuccess('Product created successfully.');
      }
      resetForm();
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (prod) => {
    const actionLabel = prod.isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${actionLabel} "${prod.name}"?`)) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      if (prod.isActive) {
        await deleteAdminProduct(prod._id);
      } else {
        await updateAdminProduct(prod._id, { isActive: true });
      }
      setSuccess(`Product ${actionLabel}d successfully.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.message || `Failed to ${actionLabel} product`);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Manage Products</h1>

      {error && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Create / Edit Form */}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-gray-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">
            {editingId ? 'Edit Product' : 'Create Product'}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-xs font-medium text-gray-600 underline">
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-gray-700">Product Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700">Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700">Stock</label>
            <input
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-gray-700">Image URL</label>
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              placeholder="https://example.com/product.jpg"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          {form.image.trim() && (
            <div className="flex items-end">
              <img
                src={form.image}
                alt="Preview"
                className="h-14 w-14 rounded-md border border-gray-200 object-cover"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Create Product'}
        </button>
      </form>

      {/* Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setAppliedSearch(search.trim());
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="flex-1 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">
          Search
        </button>
      </form>

      {/* Products Table */}
      {loading ? (
        <p className="text-sm text-gray-500">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">
          No products found.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((prod) => (
                <tr key={prod._id}>
                  <td className="px-4 py-3 font-medium text-gray-900">{prod.name}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {prod.category?.name || '—'}
                  </td>
                  <td className="px-4 py-3">${Number(prod.price || 0).toFixed(2)}</td>
                  <td className="px-4 py-3">{prod.stock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        prod.isActive
                          ? 'bg-green-50 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {prod.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <button
                      type="button"
                      onClick={() => handleEdit(prod)}
                      className="text-xs font-medium text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(prod)}
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      {prod.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-gray-300 bg-white px-3 py-1 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-gray-300 bg-white px-3 py-1 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

