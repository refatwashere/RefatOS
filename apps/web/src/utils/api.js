const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api').replace(/\/$/, '');
const API_ORIGIN = API_BASE.replace(/\/api$/, '');
const ACCESS_TOKEN_KEY = 'refatos-access-token';
const REFRESH_TOKEN_KEY = 'refatos-refresh-token';

function getStoredValue(key) {
  return typeof window !== 'undefined' ? window.localStorage.getItem(key) || '' : '';
}

function setStoredValue(key, value) {
  if (typeof window === 'undefined') return;
  if (value) window.localStorage.setItem(key, value);
  else window.localStorage.removeItem(key);
}

export function loadStoredSession() {
  return {
    accessToken: getStoredValue(ACCESS_TOKEN_KEY) || getStoredValue('refatos-token'),
    refreshToken: getStoredValue(REFRESH_TOKEN_KEY)
  };
}

export function storeSessionTokens({ accessToken = '', refreshToken = '' }) {
  setStoredValue(ACCESS_TOKEN_KEY, accessToken);
  setStoredValue(REFRESH_TOKEN_KEY, refreshToken);
  setStoredValue('refatos-token', accessToken);
}

export function clearStoredSession() {
  setStoredValue(ACCESS_TOKEN_KEY, '');
  setStoredValue(REFRESH_TOKEN_KEY, '');
  setStoredValue('refatos-token', '');
}

async function parseResponse(response) {
  const isJson = response.headers.get('content-type')?.includes('application/json');
  return isJson ? response.json() : response.text();
}

async function refreshSession() {
  const refreshToken = getStoredValue(REFRESH_TOKEN_KEY);
  if (!refreshToken) return null;

  const response = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken })
  });

  const payload = await parseResponse(response);
  if (!response.ok || !payload?.accessToken) {
    clearStoredSession();
    return null;
  }

  storeSessionTokens(payload);
  return payload;
}

async function request(path, options = {}, retryOnAuth = true) {
  try {
    const { accessToken } = loadStoredSession();
    const headers = {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(options.headers || {})
    };

    const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const payload = await parseResponse(response);

    if (response.status === 401 && retryOnAuth && !path.startsWith('/auth/')) {
      const refreshed = await refreshSession();
      if (refreshed?.accessToken) {
        return request(path, options, false);
      }
    }

    if (!response.ok) {
      throw new Error(payload?.error?.message || payload?.message || `Request failed for ${path}`);
    }

    return payload;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(`Could not reach the API at ${API_BASE}. Check that the backend URL is correct and the server is running.`);
    }
    throw error;
  }
}

export const fetchJson = (path) => request(path);
export const postJson = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) });
export const putJson = (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) });
export const deleteJson = (path) => request(path, { method: 'DELETE' });
export const postForm = (path, formData) => request(path, { method: 'POST', body: formData });
export const getApiUrl = (path) => `${API_BASE}${path}`;
export const getUploadUrl = (path) => `${API_ORIGIN}${path}`;
