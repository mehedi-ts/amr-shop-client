import { apiRequest } from '@/lib/api';

export async function getProfile() {
  const response = await apiRequest('/users/me', { method: 'GET' });
  return response.data?.user || null;
}

export async function updateProfile({ name }) {
  const response = await apiRequest('/users/me', {
    method: 'PATCH',
    body: { name },
  });
  return response.data?.user || null;
}

