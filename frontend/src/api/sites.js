import { request } from '.';

export const listSites = (query) => request('/sites', { query });
export const getSite = (id) => request(`/sites/${id}`);
export const createSite = (body) => request('/sites', { method: 'POST', body });
export const updateSite = (id, body) => request(`/sites/${id}`, { method: 'PUT', body });
export const deleteSite = (id) => request(`/sites/${id}`, { method: 'DELETE' });
export const getStats = () => request('/sites/stats');
