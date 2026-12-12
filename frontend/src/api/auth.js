import { request } from '.';

export const signup = (body) => request('/auth/signup', { method: 'POST', body });
export const login = (body) => request('/auth/login', { method: 'POST', body });
export const logout = () => request('/auth/logout', { method: 'POST' });
export const getMe = () => request('/auth/me');
