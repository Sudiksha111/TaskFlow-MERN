import api from './api.js';

export const userService = {
  async updateProfile(payload) {
    const { data } = await api.put('/users/profile', payload);
    return data.data.user;
  },

  async changePassword(payload) {
    const { data } = await api.put('/users/change-password', payload);
    return data.message;
  },
};
