import { apiRequest } from '@/lib/api';

/**
 * Fetch paginated, filtered products from the backend.
 */
export async function getProducts(params = {}) {
  const query = new URLSearchParams();

  if (params.page !== undefined && params.page !== '') {
    query.set('page', String(params.page));
  }
  if (params.limit !== undefined && params.limit !== '') {
    query.set('limit', String(params.limit));
  }
  if (typeof params.search === 'string' && params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (typeof params.category === 'string' && params.category.trim()) {
    query.set('category', params.category.trim());
  }
  if (params.minPrice !== undefined && params.minPrice !== '') {
    query.set('minPrice', String(params.minPrice));
  }
  if (params.maxPrice !== undefined && params.maxPrice !== '') {
    query.set('maxPrice', String(params.maxPrice));
  }
  if (params.onSale === true || params.onSale === 'true') {
    query.set('onSale', 'true');
  }

  const queryString = query.toString();
  const endpoint = queryString ? `/products?${queryString}` : '/products';
  const response = await apiRequest(endpoint, { method: 'GET' });
  return response.data;
}

/**
 * Fetch a single active product by ID.
 */
export async function getProductById(id) {
  const response = await apiRequest(`/products/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
  return response.data?.product || null;
}

