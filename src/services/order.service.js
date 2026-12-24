import { apiRequest } from '@/lib/api';

export async function createCheckout({ items, shippingAddress }) {
  const response = await apiRequest('/orders/checkout', {
    method: 'POST',
    body: { items, shippingAddress },
  });
  return response.data;
}

export async function getMyOrders({ page = 1, limit = 10 } = {}) {
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const response = await apiRequest(`/orders?${query.toString()}`, {
    method: 'GET',
  });
  return response.data;
}

export async function getMyOrderById(id) {
  const response = await apiRequest(`/orders/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
  return response.data?.order || null;
}

export async function verifyOrderPayment(id) {
  const response = await apiRequest(
    `/orders/${encodeURIComponent(id)}/verify-payment`,
    {
      method: 'POST',
    }
  );
  return response.data?.order || null;
}

export async function cancelMyOrder(id) {
  const response = await apiRequest(`/orders/${encodeURIComponent(id)}/cancel`, {
    method: 'POST',
  });
  return response.data?.order || null;
}

