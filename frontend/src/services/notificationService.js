import API from './api';

export const getNotifications = (params) => API.get('/notifications/', { params });
export const getUnreadCount = () => API.get('/notifications/unread-count');
export const markRead = (id) => API.post(`/notifications/${id}/read`);
export const markAllRead = () => API.post('/notifications/mark-all-read');
export const sendNotification = (data) => API.post('/notifications/', data);
export const deleteNotification = (id) => API.delete(`/notifications/${id}`);
