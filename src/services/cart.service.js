import { apiRequest } from '@/lib/api';

export async function getCart() {
  const response = await apiRequest('/cart', { method: 'GET' });
  return response.data?.cart || { items: [], subtotal: 0, itemCount: 0 };
}

export async function addCartItem({ productId, quantity }) {
  const response = await apiRequest('/cart/items', {
    method: 'POST',
    body: { productId, quantity },
  });
  return response.data?.cart;
}

export async function updateCartItem(productId, quantity) {
  const response = await apiRequest(`/cart/items/${encodeURIComponent(productId)}`, {
    method: 'PATCH',
    body: { quantity },
  });
  return response.data?.cart;
}

export async function removeCartItem(productId) {
  const response = await apiRequest(`/cart/items/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
  return response.data?.cart;
}

export async function clearCart() {
  const response = await apiRequest('/cart', {
    method: 'DELETE',
  });
  return response.data?.cart;
}

