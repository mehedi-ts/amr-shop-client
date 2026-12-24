'use client';

import { useEffect, useState } from 'react';
import Badge from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
} from '@/services/admin.service';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadCategories = async () => {
      try {
        const res = await getAdminCategories({
          page: 1,
          limit: 50,
          search: appliedSearch,
        });
        if (isMounted) {
          setCategories(res?.items || []);
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load categories');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, [appliedSearch, reloadKey]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await updateAdminCategory(editingId, {
          name: name.trim(),
          description: description.trim(),
        });
        setSuccess('Category updated successfully.');
      } else {
        await createAdminCategory({
          name: name.trim(),
          description: description.trim(),
        });
        setSuccess('Category created successfully.');
      }
      resetForm();
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.message || 'Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (cat) => {
    if (!window.confirm(`Deactivate category "${cat.name}"?`)) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await deleteAdminCategory(cat._id);
      setSuccess('Category deactivated successfully.');
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.message || 'Could not deactivate category');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[30px]">
          Categories
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Organize products into active store categories.
        </p>
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[12px] border border-[#E5E5E5] bg-white p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[#111111]">
            {editingId ? 'Edit Category' : 'Create Category'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-[#666666] underline hover:text-[#111111]"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#111111]">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Electronics"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#111111]">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white transition-colors hover:bg-black/85 disabled:opacity-50"
        >
          {submitting
            ? 'Saving...'
            : editingId
            ? 'Update Category'
            : 'Create Category'}
        </button>
      </form>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedSearch(search.trim());
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories..."
          className="h-11 flex-1 rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
        >
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-[#666666]">Loading categories...</p>
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories found"
          description="Create a category above before adding products."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="space-y-3 rounded-[12px] border border-[#E5E5E5] bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#111111]">{cat.name}</p>
                    <p className="text-xs text-[#666666]">
                      {cat.description || 'No description'}
                    </p>
                  </div>
                  <Badge variant={cat.isActive ? 'success' : 'neutral'}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="flex gap-3 border-t border-[#E5E5E5] pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat._id);
                      setName(cat.name || '');
                      setDescription(cat.description || '');
                      setError('');
                      setSuccess('');
                    }}
                    className="min-h-[44px] text-xs font-medium text-[#111111] underline"
                  >
                    Edit
                  </button>
                  {cat.isActive && (
                    <button
                      type="button"
                      onClick={() => handleDeactivate(cat)}
                      className="min-h-[44px] text-xs font-medium text-red-700 underline"
                    >
                      Deactivate
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E5E5] bg-[#F7F7F7] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-[#F7F7F7]">
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      {cat.name}
                    </td>
                    <td className="px-4 py-3 text-[#666666]">
                      {cat.description || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.isActive ? 'success' : 'neutral'}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="space-x-4 px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(cat._id);
                          setName(cat.name || '');
                          setDescription(cat.description || '');
                          setError('');
                          setSuccess('');
                        }}
                        className="text-xs font-medium text-[#111111] underline"
                      >
                        Edit
                      </button>
                      {cat.isActive && (
                        <button
                          type="button"
                          onClick={() => handleDeactivate(cat)}
                          className="text-xs font-medium text-red-700 underline"
                        >
                          Deactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
