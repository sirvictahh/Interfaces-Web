import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '@/stores/useAuthStore';

interface AuthRouteProps {
  children: React.ReactNode;
}

const AuthRoute: React.FC<AuthRouteProps> = ({ children }) => {
  const location = useLocation();
  const { userMenus } = useAuthStore();

  // Verifica se o caminho atual está nos menus de permissão do utilizador
  const hasPermission = (path: string) => {
  
    return userMenus.some(menu => {
      if (menu.path === path) return true;
      // Verifica os submenus
      if (menu.children) {
        return menu.children.some((child: { path: string }) => child.path === path);
      }
      return false;
    });
  };

  // Se o utilizador não tiver permissão para aceder ao caminho atual, redireciona para a página 403
  if (!hasPermission(location.pathname)) {
    return <Navigate to="/403" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default AuthRoute;