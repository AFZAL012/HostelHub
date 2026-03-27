import API from './api';

export const getPayments = (params) => API.get('/payments/', { params });
export const getPayment = (id) => API.get(`/payments/${id}`);
export const generateFee = (data) => API.post('/payments/generate', data);
export const payFee = (id, data) => API.put(`/payments/${id}/pay`, data);
export const bulkGenerateFees = (data) => API.post('/payments/bulk-generate', data);
export const getPaymentStats = (params) => API.get('/payments/stats', { params });
