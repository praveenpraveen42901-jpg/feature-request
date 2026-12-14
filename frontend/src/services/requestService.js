import api from './api';

export const requestService = {
  async createRequest(payload) {
    const { data } = await api.post('/requests', payload);
    return data.data.request;
  },

  async getMyRequests(params = {}) {
    const { data } = await api.get('/requests/my', { params });
    return data.data;
  },

  async getRequestById(id) {
    const { data } = await api.get(`/requests/${id}`);
    return data.data.request;
  },

  async getAdminRequests(params = {}) {
    const { data } = await api.get('/admin/requests', { params });
    return data.data;
  },

  async getAdminRequestById(id) {
    const { data } = await api.get(`/admin/requests/${id}`);
    return data.data.request;
  },

  async updateStatus(id, payload) {
    const { data } = await api.patch(`/admin/requests/${id}/status`, payload);
    return data.data.request;
  },

  async updateVisibility(id, payload) {
    const { data } = await api.patch(`/admin/requests/${id}/visibility`, payload);
    return data.data.request;
  },

  async updateRemarks(id, payload) {
    const { data } = await api.patch(`/admin/requests/${id}/remarks`, payload);
    return data.data.request;
  },

  async getAdminStats() {
    const { data } = await api.get('/admin/stats');
    return data.data.stats;
  },
};
