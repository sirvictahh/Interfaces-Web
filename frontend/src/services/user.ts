import request from "@/utils/request";
import type { AxiosRequestConfig } from 'axios'; // Import AxiosRequestConfig
import type { User } from "@/types/user";
import type { Role } from "@/types/role";
import type { LoginDto, RegisterDto } from "@/types/auth";

// Efetua o login do utilizador
export async function login(data: LoginDto) {
  return request.post("/auth/login", data);
}

// Regista um novo utilizador
export async function register(data: RegisterDto) {
  return request.post("/auth/register", data);
}

// Obtém as informações do utilizador atual
export async function getCurrentUser(config?: AxiosRequestConfig) {
  return request.get("/auth/current", config);
}

export interface UserData extends User {
  id: number;
  username: string;
  email: string;
  isActive: boolean;
  roles: Role[];
  createdAt: string;
  updatedAt: string;
  avatar?: string;
}

export interface UserQueryParams {
  userId?: number;
  username?: string;
  email?: string;
}

export async function getUsers(params?: UserQueryParams) {
  return request.get<UserData[]>("/users", { params });
}

export async function updateUser(id: number, data: Partial<UserData>) {
  return request.patch<UserData>(`/users/${id}`, data);
}

export async function deleteUser(id: number) {
  return request.delete(`/users/${id}`);
}

// Corrected service function for updating status
export async function updateUserStatus(id: number, data: { isActive: boolean }) {
  return request.patch(`/users/${id}/status`, data);
}

export async function getPublicUsers() {
  return request.get<UserData[]>('/users', { params: { isPublic: 'true' } });
}