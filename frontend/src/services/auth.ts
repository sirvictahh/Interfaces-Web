import request from '@/utils/request';

export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  email: string;
  password: string;
}

export interface User {
  id: number | string;
  username: string;
  email: string;
}

interface AuthResponse {
  access_token: string;
  user: User;
}

export async function login(params: LoginParams) {
  return request.post<AuthResponse>('/auth/login', params);
}

export async function getCurrentUser() {
  return request.get('/auth/current');
}

export async function registerApi(params: RegisterParams) {
  return request.post('/auth/register', params);
}