import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import useAuthStore from '@/stores/useAuthStore';

interface PrivateRouteProps {
  isAdminRoute?: boolean;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ isAdminRoute = false }) => {
  const { token, user, loading } = useAuthStore();
  const location = useLocation();

  // While the auth state is loading, show a spinner.
  if (loading) {
    return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }} />;
  }

  // If loading is finished and there's no token, redirect to login.
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If it's an admin route, check if the user has any role with access to system menus.
  // This is the correct, flexible way to identify an admin.
  if (isAdminRoute && !user?.roles.some(role => role.menus?.some(menu => menu.path?.startsWith('/system')))) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;