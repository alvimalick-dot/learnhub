import api from './api';

export const getUsers = () => api.get('/admin/users').then((r) => r.data.users);
export const updateUserRole = (id, role) => api.put(`/admin/users/${id}/role`, { role }).then((r) => r.data.user);
export const deleteUser = (id) => api.delete(`/admin/users/${id}`).then((r) => r.data);
export const getAnalytics = () => api.get('/admin/analytics').then((r) => r.data.analytics);
