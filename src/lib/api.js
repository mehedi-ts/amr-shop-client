const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

/**
 * Send an HTTP request to the backend API with HttpOnly cookie credentials.
 */
export async function apiRequest(endpoint, options = {}) {
  const { headers = {}, body, ...rest } = options;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const config = {
    credentials: 'include',
    headers: {
      ...(!isFormData && body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...headers,
    },
    ...(body !== undefined
      ? {
          body:
            isFormData || typeof body === 'string' ? body : JSON.stringify(body),
        }
      : {}),
    ...rest,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || (data && data.success === false)) {
    const error = new Error(data?.message || 'Something went wrong');
    error.status = response.status;
    throw error;
  }

  return data;
}

