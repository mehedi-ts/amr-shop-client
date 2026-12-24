import { apiRequest } from '@/lib/api';

/**
 * Fetch active categories from the backend.
 */
export async function getCategories(params = {}) {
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

  const queryString = query.toString();
  const endpoint = queryString ? `/categories?${queryString}` : '/categories';
  const response = await apiRequest(endpoint, { method: 'GET' });
  return response.data;
}

