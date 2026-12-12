import { request } from '.';

export const updateProfile = (body) => request('/users/me', { method: 'PATCH', body });
export const deleteAccount = () => request('/users/me', { method: 'DELETE' });
