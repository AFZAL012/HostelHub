import API from './api';

export const getDashboardOverview = () => API.get('/dashboard/overview');
export const getComplaintCategories = () => API.get('/dashboard/complaint-categories');
export const getPaymentSummary = () => API.get('/dashboard/payment-summary');
export const getComplaintsTrend = (days = 30) => API.get(`/dashboard/complaints-trend?days=${days}`);
export const getLeaveAnalytics = () => API.get('/dashboard/leave-analytics');
export const getRoomOccupancy = () => API.get('/dashboard/room-occupancy');
export const getRecentActivity = () => API.get('/dashboard/recent-activity');
