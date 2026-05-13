import { defineStore } from 'pinia';
import request from '../utils/request';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('takeout_token') || '',
    user: JSON.parse(localStorage.getItem('takeout_user') || 'null')
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    isAdmin: (state) => state.user?.role === 'admin',
    isOperator: (state) => state.user?.role === 'operator' || state.user?.role === 'admin',
    currentUser: (state) => state.user
  },
  actions: {
    async login(username, password) {
      try {
        const res = await request.post('/auth/login', { username, password });
        if (res.success && res.data) {
          this.token = res.data.token;
          this.user = res.data.user;
          localStorage.setItem('takeout_token', res.data.token);
          localStorage.setItem('takeout_user', JSON.stringify(res.data.user));
          return true;
        }
        return false;
      } catch (error) {
        console.error('Login action error:', error);
        throw error;
      }
    },
    async fetchProfile() {
      if (!this.token) return;
      try {
        const res = await request.get('/auth/me');
        if (res.success && res.data) {
          this.user = res.data;
          localStorage.setItem('takeout_user', JSON.stringify(res.data));
        }
      } catch (error) {
        console.error('Fetch profile action error:', error);
      }
    },
    logout() {
      this.token = '';
      this.user = null;
      localStorage.removeItem('takeout_token');
      localStorage.removeItem('takeout_user');
    }
  }
});
