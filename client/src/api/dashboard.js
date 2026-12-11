import { apiRequest } from './client.js';

export async function getSummary() {
  const response = await apiRequest('/dashboard/summary');
  return response.data;
}

export async function getActivity({ weeks } = {}) {
  const query = weeks ? `?weeks=${weeks}` : '';
  const response = await apiRequest(`/dashboard/activity${query}`);
  return response.data;
}

export async function getFollowUps() {
  const response = await apiRequest('/dashboard/followups');
  return response.data;
}
