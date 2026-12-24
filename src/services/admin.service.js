import { apiRequest } from '@/lib/api';

export async function getDashboardStats() {
  const response = await apiRequest('/admin/dashboard', { method: 'GET' });
  return response.data;
}

export async function getAdminProducts({ page = 1, limit = 10, search = '' } = {}) {
  const q = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search.trim()) q.set('search', search.trim());
  const response = await apiRequest(`/admin/products?${q.toString()}`, { method: 'GET' });
  return response.data;
}

export async function createAdminProduct(payload) {
  const response = await apiRequest('/products', { method: 'POST', body: payload });
  return response.data?.product;
}

export async function updateAdminProduct(id, payload) {
  const response = await apiRequest(`/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
  return response.data?.product;
}

export async function deleteAdminProduct(id) {
  const response = await apiRequest(`/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return response.data?.product;
}

export async function uploadProductImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  const response = await apiRequest('/admin/upload', {
    method: 'POST',
    body: formData,
  });
  return response.data;
}

export async function getAdminCategories({ page = 1, limit = 20, search = '' } = {}) {
  const q = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search.trim()) q.set('search', search.trim());
  const response = await apiRequest(`/admin/categories?${q.toString()}`, { method: 'GET' });
  return response.data;
}

export async function createAdminCategory(payload) {
  const response = await apiRequest('/categories', { method: 'POST', body: payload });
  return response.data?.category;
}

export async function updateAdminCategory(id, payload) {
  const response = await apiRequest(`/categories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
  return response.data?.category;
}

export async function deleteAdminCategory(id) {
  const response = await apiRequest(`/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return response.data?.category;
}

export async function getAdminOrders({
  page = 1,
  limit = 10,
  status = '',
  paymentStatus = '',
} = {}) {
  const q = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) q.set('status', status);
  if (paymentStatus) q.set('paymentStatus', paymentStatus);
  const response = await apiRequest(`/orders/admin/all?${q.toString()}`, { method: 'GET' });
  return response.data;
}

export async function getAdminOrderById(id) {
  const response = await apiRequest(`/orders/admin/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
  return response.data?.order || null;
}

export async function updateAdminOrderStatus(id, status) {
  const response = await apiRequest(`/orders/admin/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  });
  return response.data?.order || null;
}

export async function getAdminPayments({ page = 1, limit = 10, status = '' } = {}) {
  const q = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) q.set('status', status);
  const response = await apiRequest(`/admin/payments?${q.toString()}`, { method: 'GET' });
  return response.data;
}

export async function getAdminUsers({ page = 1, limit = 10, search = '' } = {}) {
  const q = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (search.trim()) q.set('search', search.trim());
  const response = await apiRequest(`/admin/users?${q.toString()}`, { method: 'GET' });
  return response.data;
}

export async function updateAdminUserRole(id, role) {
  const response = await apiRequest(`/admin/users/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    body: { role },
  });
  return response.data?.user;
}

export async function toggleAdminUserBlock(id, isBlocked) {
  const response = await apiRequest(`/admin/users/${encodeURIComponent(id)}/block`, {
    method: 'PATCH',
    body: { isBlocked },
  });
  return response.data?.user;
}

