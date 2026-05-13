import axios from 'axios';
import { ElMessage } from 'element-plus';

const service = axios.create({
  baseURL: '/api',
  timeout: 10000
});

// Request Interceptor
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('takeout_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response Interceptor
service.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.success === false) {
      ElMessage.error(res.message || '请求处理失败');
      return Promise.reject(new Error(res.message || 'Error'));
    }
    return res;
  },
  (error) => {
    console.error('API Error:', error.response);
    const message = error.response?.data?.message || '网络连接异常，请稍后重试';
    
    ElMessage.error(message);
    
    // If Unauthorized (Token expired or invalid), clear store and redirect to login
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('takeout_token');
      localStorage.removeItem('takeout_user');
      // If we are in client browser, redirect
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default service;
export { service as request };
