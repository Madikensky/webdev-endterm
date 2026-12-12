import { request } from '.';

export const listSiteIssues = (siteId, query) => request(`/sites/${siteId}/issues`, { query });
export const createIssue = (siteId, body) => request(`/sites/${siteId}/issues`, { method: 'POST', body });
export const listMyIssues = (query) => request('/issues', { query });
export const getIssue = (id) => request(`/issues/${id}`);
export const updateIssue = (id, body) => request(`/issues/${id}`, { method: 'PUT', body });
export const deleteIssue = (id) => request(`/issues/${id}`, { method: 'DELETE' });
