'use client';

import { useEffect, useRef, useState } from 'react';
import Badge from '@/components/ui/Badge';
import CategoryVisual, {
  CATEGORY_ICON_OPTIONS,
} from '@/components/ui/CategoryVisual';
import { Alert, EmptyState } from '@/components/ui/Feedback';
import { TagIcon } from '@/components/ui/Icons';
import { useToast } from '@/context/ToastContext';
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
  uploadProductImage,
} from '@/services/admin.service';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

export default function AdminCategoriesPage() {
  const toast = useToast();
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
  const [image, setImage] = useState('');
  const [icon, setIcon] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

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
    setImage('');
    setIcon('');
    setUploadError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setName(cat.name || '');
    setDescription(cat.description || '');
    setImage(cat.image || '');
    setIcon(cat.icon || '');
    setUploadError('');
    setError('');
    setSuccess('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      const msg = 'Please select a JPG, PNG, or WebP image.';
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      const msg = 'Image must be 2 MB or smaller.';
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    setUploadingImage(true);
    try {
      const uploaded = await uploadProductImage(file);
      const uploadedUrl = uploaded?.imageUrl || uploaded?.url;
      if (!uploadedUrl) {
        throw new Error('Upload succeeded but no image URL was returned.');
      }
      setImage(uploadedUrl);
      toast.success('Category image uploaded.');
    } catch (err) {
      const msg = err.message || 'Failed to upload image';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) {
      const msg = 'Category name is required.';
      setError(msg);
      toast.error(msg);
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      image: image.trim(),
      icon: icon.trim(),
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateAdminCategory(editingId, payload);
        setSuccess('Category updated successfully.');
        toast.success('Category updated successfully.');
      } else {
        await createAdminCategory(payload);
        setSuccess('Category created successfully.');
        toast.success('Category created successfully.');
      }
      resetForm();
      setReloadKey((k) => k + 1);
    } catch (err) {
      const msg = err.message || 'Failed to save category';
      setError(msg);
      toast.error(msg);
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
      toast.success('Category deactivated successfully.');
      setReloadKey((k) => k + 1);
    } catch (err) {
      const msg = err.message || 'Could not deactivate category';
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[#111111] md:text-[30px]">
          Categories
        </h1>
        <p className="mt-1 text-sm text-[#666666]">
          Organize products into active store categories with optional images or icons.
        </p>
      </div>

      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[12px] border border-[#E5E5E5] bg-white p-5"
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
            <label
              htmlFor="category-name"
              className="block text-xs font-medium text-[#111111]"
            >
              Name
            </label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Electronics"
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="category-description"
              className="block text-xs font-medium text-[#111111]"
            >
              Description (optional)
            </label>
            <input
              id="category-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              className="mt-1.5 h-11 w-full rounded-[10px] border border-[#E5E5E5] bg-white px-3 text-sm focus:border-[#111111] focus:outline-none"
            />
          </div>
        </div>

        {/* Visual Support: Optional Image Upload & Icon Picker */}
        <div className="grid grid-cols-1 gap-5 border-t border-[#E5E5E5] pt-4 lg:grid-cols-2">
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-[#111111]">
              Category Image (optional)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageUpload}
                disabled={uploadingImage}
                className="block w-full max-w-xs text-xs text-[#666666] file:mr-3 file:min-h-[38px] file:rounded-[8px] file:border file:border-[#E5E5E5] file:bg-[#F7F7F7] file:px-3 file:text-xs file:font-medium file:text-[#111111] hover:file:bg-[#EDEDED]"
              />
              {image ? (
                <button
                  type="button"
                  onClick={() => {
                    setImage('');
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="min-h-[38px] rounded-[8px] border border-[#E5E5E5] px-3 text-xs font-medium text-[#666666] hover:text-[#111111]"
                >
                  Remove Image
                </button>
              ) : null}
            </div>
            {uploadingImage ? (
              <p className="text-xs text-[#666666]">Uploading image...</p>
            ) : null}
            {uploadError ? (
              <p className="text-xs text-red-700">{uploadError}</p>
            ) : null}
            <p className="text-[11px] text-[#666666]">
              JPG, PNG, or WebP up to 2 MB. Uploaded image takes priority over icon.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#111111]">
                Category Icon (optional)
              </label>
              {icon ? (
                <button
                  type="button"
                  onClick={() => setIcon('')}
                  className="text-[11px] font-medium text-[#666666] underline hover:text-[#111111]"
                >
                  Use Default
                </button>
              ) : null}
            </div>
            <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11">
              <button
                type="button"
                title="Default Icon"
                onClick={() => setIcon('')}
                className={`flex h-10 items-center justify-center rounded-[8px] border text-xs transition-colors ${
                  icon === ''
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#E5E5E5] bg-white text-[#666666] hover:border-[#111111] hover:text-[#111111]'
                }`}
              >
                <TagIcon className="h-4 w-4" />
              </button>
              {CATEGORY_ICON_OPTIONS.map(({ name: iconName, label, Icon }) => {
                const selected = icon === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    title={label}
                    aria-label={label}
                    onClick={() => setIcon(iconName)}
                    className={`flex h-10 items-center justify-center rounded-[8px] border transition-colors ${
                      selected
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111] hover:bg-[#F7F7F7]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Preview */}
        <div className="rounded-[10px] border border-[#E5E5E5] bg-[#F7F7F7] p-3.5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#666666]">
            Live Preview
          </p>
          <div className="flex items-center gap-3 rounded-[10px] border border-[#E5E5E5] bg-white p-3 sm:max-w-xs">
            <CategoryVisual
              category={{ name: name || 'Category', image, icon }}
              size="md"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#111111]">
                {name.trim() || 'Category Name'}
              </p>
              <p className="truncate text-xs text-[#666666]">
                {description.trim() || 'Explore →'}
              </p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || uploadingImage}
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
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <CategoryVisual category={cat} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#111111]">
                        {cat.name}
                      </p>
                      <p className="truncate text-xs text-[#666666]">
                        {cat.description || 'No description'}
                      </p>
                    </div>
                  </div>
                  <Badge variant={cat.isActive ? 'success' : 'neutral'}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="flex gap-3 border-t border-[#E5E5E5] pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleEdit(cat)}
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
                  <th className="px-4 py-3">Visual</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-[#F7F7F7]">
                    <td className="px-4 py-3">
                      <CategoryVisual category={cat} size="sm" />
                    </td>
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
                        onClick={() => handleEdit(cat)}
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
