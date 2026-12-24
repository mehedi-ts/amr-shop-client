'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/context/ToastContext';
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminCategories,
  getAdminProducts,
  updateAdminProduct,
  uploadProductImage,
} from '@/services/admin.service';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '',
  image: '',
  category: '',
  discountEnabled: false,
  discountPercentage: '',
};

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export default function AdminProductsPage() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');
  const [catReloadKey, setCatReloadKey] = useState(0);

  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const refreshCategories = () => setCatReloadKey((k) => k + 1);

  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const catRes = await getAdminCategories({ page: 1, limit: 50 });
        const activeOnly = (catRes?.items || []).filter((c) => c.isActive);
        if (isMounted) {
          setCategories(activeOnly);
          setCategoriesError('');
        }
      } catch (err) {
        if (isMounted) {
          setCategoriesError(err.message || 'Failed to load categories');
        }
      } finally {
        if (isMounted) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();
    const handleFocus = () => setCatReloadKey((k) => k + 1);
    window.addEventListener('focus', handleFocus);
    return () => {
      isMounted = false;
      window.removeEventListener('focus', handleFocus);
    };
  }, [catReloadKey]);

  useEffect(() => {
    let isMounted = true;
    const loadProducts = async () => {
      try {
        const prodRes = await getAdminProducts({
          page,
          limit: 10,
          search: appliedSearch,
        });
        if (isMounted) {
          setProducts(prodRes?.items || []);
          setPagination(
            prodRes?.pagination || { page: 1, totalPages: 1, total: 0 }
          );
          setError('');
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load products');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadProducts();
    return () => {
      isMounted = false;
    };
  }, [page, appliedSearch, reloadKey]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setUploadError('');
    setShowUrlInput(false);
    setError('');
    setSuccess('');
    refreshCategories();
    setModalOpen(true);
  };

  const openEditModal = (prod) => {
    setEditingId(prod._id);
    setForm({
      name: prod.name || '',
      description: prod.description || '',
      price: String(prod.price ?? ''),
      stock: String(prod.stock ?? ''),
      image: prod.image || '',
      category:
        typeof prod.category === 'object'
          ? prod.category?._id || ''
          : prod.category || '',
      discountEnabled: Boolean(prod.discountEnabled),
      discountPercentage: prod.discountPercentage
        ? String(prod.discountPercentage)
        : '',
    });
    setFieldErrors({});
    setUploadError('');
    setShowUrlInput(false);
    setError('');
    setSuccess('');
    refreshCategories();
    setModalOpen(true);
  };

  const closeModal = () => {
    if (submitting || uploadingImage) return;
    setModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setUploadError('');
  };

  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      const msg = 'Only JPG, PNG, and WebP images are allowed.';
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      const msg = 'Image size must be 2 MB or less.';
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    setUploadingImage(true);
    try {
      const data = await uploadProductImage(file);
      if (!data?.imageUrl) {
        throw new Error('Upload succeeded but no image URL was returned');
      }
      setForm((prev) => ({ ...prev, image: data.imageUrl }));
      setFieldErrors((prev) => ({ ...prev, image: '' }));
      toast.success('Product image uploaded.');
    } catch (err) {
      const msg = err.message || 'Image upload failed';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploadingImage(false);
    }
  };

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required.';
    if (!form.category) errs.category = 'Please select an active category.';

    const priceNum = Number(form.price);
    if (form.price === '' || Number.isNaN(priceNum) || priceNum < 0) {
      errs.price = 'Price must be a non-negative number.';
    }

    const stockNum = Number(form.stock);
    if (form.stock === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      errs.stock = 'Stock must be a non-negative whole number.';
    }

    if (!form.image.trim()) {
      errs.image = 'Please upload a product image or provide an image URL.';
    }

    if (!form.description.trim()) {
      errs.description = 'Product description is required.';
    }

    if (form.discountEnabled) {
      const pct = Number(form.discountPercentage);
      if (
        form.discountPercentage === '' ||
        !Number.isInteger(pct) ||
        pct < 1 ||
        pct > 99
      ) {
        errs.discountPercentage =
          'Discount percentage must be a whole number from 1 to 99.';
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) {
      toast.error('Please fix the highlighted form errors.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        image: form.image.trim(),
        category: form.category,
        discountEnabled: Boolean(form.discountEnabled),
        discountPercentage: form.discountEnabled
          ? Number(form.discountPercentage)
          : 0,
      };

      if (editingId) {
        await updateAdminProduct(editingId, payload);
        setSuccess('Product updated successfully.');
        toast.success('Product updated successfully.');
      } else {
        await createAdminProduct(payload);
        setSuccess('Product created successfully.');
        toast.success('Product created successfully.');
      }
      setModalOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setFieldErrors({});
      setUploadError('');
      setShowUrlInput(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      const msg = err.message || 'Failed to save product';
      setError(msg);
      toast.error(msg);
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[30px]">
            Products
          </h1>
          <p className="mt-1 text-sm text-[#666666]">
            Manage store inventory ({pagination.total} total)
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white transition-colors hover:bg-black/85"
        >
          + Create Product
        </button>
      </div>

      {!modalOpen && <Alert type="error">{error}</Alert>}
      <Alert type="success">{success}</Alert>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setAppliedSearch(search.trim());
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name..."
          className="h-11 flex-1 rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
          >
            Search
          </button>
          {appliedSearch && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setAppliedSearch('');
                setPage(1);
              }}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111]"
            >
              Clear
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="py-8 text-center text-sm text-[#666666]">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description={
            appliedSearch
              ? 'Try clearing your search filter.'
              : 'Get started by creating your first product.'
          }
          action={
            !appliedSearch ? (
              <button
                type="button"
                onClick={openCreateModal}
                className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white"
              >
                Create Product
              </button>
            ) : null
          }
        />
      ) : (
        <>
          {/* Mobile Product Cards */}
          <div className="space-y-3 md:hidden">
            {products.map((prod) => (
              <div
                key={prod._id}
                className="space-y-3 rounded-[12px] border border-[#E5E5E5] bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="h-14 w-14 shrink-0 rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#111111]">
                      {prod.name}
                    </p>
                    <p className="text-xs text-[#666666]">
                      {prod.category?.name || 'General'} &middot; $
                      {Number(prod.effectivePrice ?? prod.price ?? 0).toFixed(2)}
                      {prod.isOnSale && ` (-${prod.discountPercentage}%)`} &middot;
                      Stock: {prod.stock}
                    </p>
                  </div>
                  <Badge variant={prod.isActive ? 'success' : 'neutral'}>
                    {prod.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                <div className="flex gap-4 border-t border-[#E5E5E5] pt-2.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(prod)}
                    className="min-h-[44px] text-xs font-medium text-[#111111] underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(prod)}
                    className="min-h-[44px] text-xs font-medium text-red-700 underline"
                  >
                    {prod.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-[12px] border border-[#E5E5E5] bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E5E5] bg-[#F7F7F7] text-xs uppercase text-[#666666]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-[#F7F7F7]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="h-11 w-11 shrink-0 rounded-[8px] border border-[#E5E5E5] bg-[#F7F7F7] object-contain p-1"
                        />
                        <span className="font-medium text-[#111111]">
                          {prod.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#666666]">
                      {prod.category?.name || '—'}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#111111]">
                      <span>
                        ${Number(prod.effectivePrice ?? prod.price ?? 0).toFixed(2)}
                      </span>
                      {prod.isOnSale && (
                        <span className="ml-1.5 text-xs text-[#666666]">
                          <span className="line-through">
                            ${Number(prod.price || 0).toFixed(2)}
                          </span>{' '}
                          (-{prod.discountPercentage}%)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#111111]">{prod.stock}</td>
                    <td className="px-4 py-3">
                      <Badge variant={prod.isActive ? 'success' : 'neutral'}>
                        {prod.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="space-x-4 px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(prod)}
                        className="text-xs font-medium text-[#111111] underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(prod)}
                        className="text-xs font-medium text-red-700 underline"
                      >
                        {prod.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#666666]">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editingId ? 'Edit Product' : 'Create Product'}
      >
        <Alert type="error" className="mb-4">
          {error}
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#111111]">
                Product Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm((f) => ({ ...f, name: e.target.value }));
                  setFieldErrors((fe) => ({ ...fe, name: '' }));
                }}
                placeholder="Wireless Mouse"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-[#111111]">
                  Category
                </label>
                <button
                  type="button"
                  onClick={refreshCategories}
                  className="text-xs text-[#666666] underline hover:text-[#111111]"
                >
                  Refresh
                </button>
              </div>

              {categoriesLoading ? (
                <p className="mt-2 text-xs text-[#666666]">
                  Loading categories...
                </p>
              ) : categoriesError ? (
                <p className="mt-2 text-xs text-red-700">{categoriesError}</p>
              ) : categories.length === 0 ? (
                <div className="mt-1.5 rounded-[10px] border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                  No active categories found.{' '}
                  <Link
                    href="/admin/categories"
                    className="font-semibold underline"
                  >
                    Create Category
                  </Link>{' '}
                  first.
                </div>
              ) : (
                <select
                  value={form.category}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, category: e.target.value }));
                    setFieldErrors((fe) => ({ ...fe, category: '' }));
                  }}
                  className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
              {fieldErrors.category && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.category}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111111]">
                Price ($)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => {
                  setForm((f) => ({ ...f, price: e.target.value }));
                  setFieldErrors((fe) => ({ ...fe, price: '' }));
                }}
                placeholder="29.99"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
              />
              {fieldErrors.price && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.price}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111111]">
                Stock
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => {
                  setForm((f) => ({ ...f, stock: e.target.value }));
                  setFieldErrors((fe) => ({ ...fe, stock: '' }));
                }}
                placeholder="10"
                className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
              />
              {fieldErrors.stock && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.stock}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#111111]">
                Product Image (JPG, PNG, WebP, max 2 MB)
              </label>
              <button
                type="button"
                onClick={() => setShowUrlInput((s) => !s)}
                className="text-xs text-[#666666] underline hover:text-[#111111]"
              >
                {showUrlInput ? 'Hide URL input' : 'Or paste image URL'}
              </button>
            </div>

            {form.image ? (
              <div className="flex flex-wrap items-center gap-4 rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] p-3">
                <img
                  src={form.image}
                  alt="Product preview"
                  className="h-20 w-20 rounded-[8px] border border-[#E5E5E5] bg-white object-contain p-1"
                />
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center rounded-[10px] border border-[#E5E5E5] bg-white px-3.5 text-xs font-medium text-[#111111] hover:bg-[#F0F0F0]">
                    {uploadingImage ? 'Uploading...' : 'Replace Image'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingImage}
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => setForm((f) => ({ ...f, image: '' }))}
                    className="min-h-[44px] rounded-[10px] border border-red-200 bg-white px-3.5 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed border-[#666666] bg-[#F7F7F7] p-5 text-center transition-colors hover:border-[#111111]">
                <span className="text-sm font-medium text-[#111111]">
                  {uploadingImage
                    ? 'Uploading image to Cloudinary...'
                    : 'Choose image from computer'}
                </span>
                <span className="mt-1 text-xs text-[#666666]">
                  JPG, PNG, or WebP up to 2 MB
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingImage}
                  onChange={handleImageFileChange}
                  className="hidden"
                />
              </label>
            )}

            {showUrlInput && (
              <input
                type="url"
                value={form.image}
                onChange={(e) => {
                  setForm((f) => ({ ...f, image: e.target.value }));
                  setFieldErrors((fe) => ({ ...fe, image: '' }));
                }}
                placeholder="https://example.com/product.jpg"
                className="h-11 w-full rounded-[10px] border border-[#E5E5E5] px-3 text-sm focus:border-[#111111] focus:outline-none"
              />
            )}

            {uploadError && (
              <p className="text-xs text-red-700">{uploadError}</p>
            )}
            {fieldErrors.image && (
              <p className="text-xs text-red-700">{fieldErrors.image}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111111]">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => {
                setForm((f) => ({ ...f, description: e.target.value }));
                setFieldErrors((fe) => ({ ...fe, description: '' }));
              }}
              placeholder="Describe the product..."
              className="mt-1.5 w-full rounded-[10px] border border-[#E5E5E5] px-3 py-2.5 text-sm focus:border-[#111111] focus:outline-none"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-red-700">
                {fieldErrors.description}
              </p>
            )}
          </div>

          {/* Optional Discount Configuration */}
          <div className="space-y-3 rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#111111]">
                Enable Discount
              </span>
              <input
                type="checkbox"
                checked={form.discountEnabled}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setForm((f) => ({
                    ...f,
                    discountEnabled: checked,
                    discountPercentage: checked ? f.discountPercentage : '',
                  }));
                  setFieldErrors((fe) => ({
                    ...fe,
                    discountPercentage: '',
                  }));
                }}
                className="h-4 w-4 accent-[#111111]"
              />
            </label>

            {form.discountEnabled && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#111111]">
                    Discount Percentage (1–99%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    step="1"
                    value={form.discountPercentage}
                    onChange={(e) => {
                      setForm((f) => ({
                        ...f,
                        discountPercentage: e.target.value,
                      }));
                      setFieldErrors((fe) => ({
                        ...fe,
                        discountPercentage: '',
                      }));
                    }}
                    placeholder="20"
                    className="mt-1 h-10 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
                  />
                  {fieldErrors.discountPercentage && (
                    <p className="mt-1 text-xs text-red-700">
                      {fieldErrors.discountPercentage}
                    </p>
                  )}
                </div>

                <div className="flex flex-col justify-center rounded-[10px] border border-[#E5E5E5] bg-white px-3 py-2 text-xs">
                  <span className="text-[#666666]">Price Preview</span>
                  {form.price !== '' && !Number.isNaN(Number(form.price)) ? (
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-[#111111]">
                        $
                        {(
                          Math.round(
                            Number(form.price) *
                              (1 -
                                (Number(form.discountPercentage) || 0) /
                                  100) *
                              100
                          ) / 100
                        ).toFixed(2)}
                      </span>
                      <span className="text-[#666666] line-through">
                        ${Number(form.price).toFixed(2)}
                      </span>
                    </div>
                  ) : (
                    <span className="mt-1 text-[#666666]">
                      Enter product price
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-[#E5E5E5] pt-4">
            <button
              type="button"
              onClick={closeModal}
              disabled={submitting || uploadingImage}
              className="min-h-[44px] rounded-[10px] border border-[#E5E5E5] bg-white px-4 text-sm font-medium text-[#111111] hover:bg-[#F7F7F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingImage || categories.length === 0}
              className="min-h-[44px] rounded-[10px] bg-[#111111] px-5 text-sm font-medium text-white hover:bg-black/85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? 'Saving...'
                : editingId
                ? 'Update Product'
                : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
