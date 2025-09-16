import React from 'react';
import { Navigate } from 'react-router-dom';
import useAuthStore from '@/stores/useAuthStore';

// Componente de guarda para rotas que requerem autenticação
export const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  if (!token) {
    return <Navigate to="/login" />;
  }
  return <>{children}</>;
};

// Componente de guarda para rotas públicas (ex: login, registo)
export const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  if (token) {
    return <Navigate to="/dashboard" />;
  }
  return <>{children}</>;
};