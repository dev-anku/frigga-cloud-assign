import { apiRequest } from './client.js';

export async function register(payload) {
  const response = await apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
    handleUnauthorized: false,
  });
  return response.data;
}

export async function login(payload) {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
    auth: false,
    handleUnauthorized: false,
  });
  return response.data;
}

export async function getMe() {
  const response = await apiRequest('/auth/me');
  return response.data;
}
