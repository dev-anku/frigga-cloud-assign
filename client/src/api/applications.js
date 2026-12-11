import { apiRequest } from './client.js';

function buildQuery(params) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value);
    }
  }

  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

export async function listApplications(params = {}) {
  const response = await apiRequest(`/applications${buildQuery(params)}`);
  return {
    applications: response.data.applications,
    meta: response.meta,
  };
}

export async function getApplication(id) {
  const response = await apiRequest(`/applications/${id}`);
  return response.data.application;
}

export async function createApplication(payload) {
  const response = await apiRequest('/applications', { method: 'POST', body: payload });
  return response.data.application;
}

export async function updateApplication(id, payload) {
  const response = await apiRequest(`/applications/${id}`, {
    method: 'PATCH',
    body: payload,
  });
  return response.data.application;
}

export async function updateApplicationStatus(id, payload) {
  const response = await apiRequest(`/applications/${id}/status`, {
    method: 'PATCH',
    body: payload,
  });
  return response.data.application;
}

export async function deleteApplication(id) {
  await apiRequest(`/applications/${id}`, { method: 'DELETE' });
}
