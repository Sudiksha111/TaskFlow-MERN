import api from './api.js';

export const taskService = {
  async list(params = {}, config = {}) {
    const { data } = await api.get('/tasks', { ...config, params });
    return data.data;
  },

  async getById(id, config = {}) {
    const { data } = await api.get(`/tasks/${id}`, config);
    return data.data.task;
  },

  async create(payload) {
    const { data } = await api.post('/tasks', payload);
    return data.data.task;
  },

  async update(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data.data.task;
  },

  async updateStatus(id, status) {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    return data.data.task;
  },

  async remove(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data.data;
  },
};
