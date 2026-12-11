import { getToken } from '../lib/token.js';

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export class RequestError extends Error {
  constructor(message, { status = 0, errors } = {}) {
    super(message);
    this.name = 'RequestError';
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, headers, auth = true, handleUnauthorized = true } = {},
) {
  const finalHeaders = { ...headers };
  let finalBody;

  if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json';
    finalBody = JSON.stringify(body);
  }

  if (auth) {
    const token = getToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: finalBody,
    });
  } catch {
    throw new RequestError("Couldn't reach the server. Check your connection and try again.");
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && handleUnauthorized) {
      window.dispatchEvent(new Event('jobtrail:unauthorized'));
    }

    throw new RequestError(payload?.message ?? `Request failed with status ${response.status}`, {
      status: response.status,
      errors: payload?.errors,
    });
  }

  return payload;
}
