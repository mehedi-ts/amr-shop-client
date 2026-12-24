const CONFIGURED_API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'
).replace(/\/+$/, '');

function getApiBaseUrl() {
  if (typeof window !== 'undefined') {
    try {
      const targetOrigin = new URL(CONFIGURED_API_URL, window.location.origin)
        .origin;
      // Use same-origin /api/v1 proxy when frontend and backend are on different
      // domains so HttpOnly auth cookies remain first-party and are not blocked.
      if (
        targetOrigin !== window.location.origin &&
        window.location.hostname !== 'localhost' &&
        window.location.hostname !== '127.0.0.1'
      ) {
        return '/api/v1';
      }
    } catch {
      return '/api/v1';
    }
  }
  return CONFIGURED_API_URL;
}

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

  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, config);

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

