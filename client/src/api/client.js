// Small fetch wrapper. Adds the JWT and turns error responses into exceptions.
const TOKEN_KEY = 'rr_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(status, data) {
    super(data.error || `Request failed (${status})`);
    this.status = status;
    /** { fieldName: message } for validation errors, otherwise {}. */
    this.fields = Object.fromEntries((data.details ?? []).map((d) => [d.path[0], d.message]));
  }
}

export async function api(path, { method = 'GET', body, headers = {} } = {}) {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}
