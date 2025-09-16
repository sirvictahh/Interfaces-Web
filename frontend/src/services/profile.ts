import request from "@/utils/request";
import type { User } from "@/types/user";

export interface Comment {
  id: number;
  content: string;
  author: User;
  createdAt: string;
}

export interface PublicProfile extends User {
  likesCount: number;
  comments: Comment[];
  liked: boolean;
}

// Obter perfil público de um utilizador
export async function getPublicProfile(username: string) {
  return request.get<PublicProfile>(`/profiles/${username}`);
}

// Atualizar as configurações do perfil do utilizador logado
export async function updateMyProfile(data: Partial<User>) {
  return request.patch<User>("/profiles/me", data);
}

// Adicionar um comentário a um perfil
export async function addComment(username: string, content: string) {
  return request.post(`/profiles/${username}/comments`, { content });
}

// Adicionar ou remover um like de um perfil
export async function toggleLike(username: string) {
  return request.post(`/profiles/${username}/like`);
}