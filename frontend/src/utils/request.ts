import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';
import { message } from 'antd';
import type { ApiResponse } from '@/types/api';

const instance = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// Intercetor de pedidos
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth-storage');
    if (token) {
      try {
        const { state } = JSON.parse(token);
        if (state.token) {
          config.headers = config.headers || {};
          config.headers.Authorization = `Bearer ${state.token}`;
        }
      } catch (error) {
        console.error('Falha ao analisar o armazenamento de autenticação:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercetor de respostas
instance.interceptors.response.use(
  (response) => {
    const data = response.data;
    if (data.code === 0 || data.code === 200) {
      return data;
    } else {
      const errorMessage = data.message || 'Falha no pedido';
      message.error(errorMessage);
      return Promise.reject(new Error(errorMessage));
    }
  },
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          message.error('Não autenticado ou sessão expirada');
          localStorage.removeItem('auth-storage');
          window.location.href = '/login';
          break;
        case 403:
          message.error('Sem permissão de acesso');
          break;
        case 404:
          message.error('O recurso solicitado não existe');
          break;
        case 500:
          message.error('Erro do servidor');
          break;
        default:
          message.error(error.response.data?.message || 'Falha no pedido');
      }
    } else if (error.request) {
      message.error('Erro de rede, por favor verifique a sua ligação');
    } else {
      message.error(error.message || 'Falha no pedido');
    }
    return Promise.reject(error);
  }
);

const request = {
  get: <T>(url: string, config?: AxiosRequestConfig) => 
    instance.get<unknown, ApiResponse<T>>(url, config),
  
  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    instance.post<unknown, ApiResponse<T>>(url, data, config),
  
  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    instance.put<unknown, ApiResponse<T>>(url, data, config),
  
  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    instance.delete<unknown, ApiResponse<T>>(url, config),
    
  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    instance.patch<unknown, ApiResponse<T>>(url, data, config),
};

export default request;