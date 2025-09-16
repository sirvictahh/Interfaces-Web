import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Spin } from 'antd';
import LayoutComponent from '@/layout/MainLayout'; 
import PrivateRoute from './PrivateRoute';

const Login = lazy(() => import('@/pages/login'));
const Register = lazy(() => import('@/pages/register'));
const Dashboard = lazy(() => import('@/pages/dashboard'));
const MenuManagement = lazy(() => import('@/pages/system/MenuManagement'));
const RoleManagement = lazy(() => import('@/pages/system/RoleManagement'));
const UserManagement = lazy(() => import('@/pages/system/UserManagement'));
const AdminManagement = lazy(() => import('@/pages/system/AdminManagement')); // Import the new component
const ProfilePage = lazy(() => import('@/pages/profile'));
const CommunityPage = lazy(() => import('@/pages/community'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const Forbidden = lazy(() => import('@/pages/403'));

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Suspense fallback={<Spin />}><Login /></Suspense>,
  },
  {
    path: '/register',
    element: <Suspense fallback={<Spin />}><Register /></Suspense>,
  },
  {
    path: '/',
    element: <PrivateRoute />,
    children: [
      {
        path: '/',
        element: <LayoutComponent />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <Suspense fallback={<Spin />}><Dashboard /></Suspense> },
          { path: 'community', element: <Suspense fallback={<Spin />}><CommunityPage /></Suspense> },
          { path: 'profile/:username', element: <Suspense fallback={<Spin />}><ProfilePage /></Suspense> },
          {
            path: 'system',
            element: <PrivateRoute isAdminRoute />,
            children: [
              { path: 'user', element: <Suspense fallback={<Spin />}><UserManagement /></Suspense> },
              { path: 'role', element: <Suspense fallback={<Spin />}><RoleManagement /></Suspense> },
              { path: 'menu', element: <Suspense fallback={<Spin />}><MenuManagement /></Suspense> },
              { path: 'admin', element: <Suspense fallback={<Spin />}><AdminManagement /></Suspense> }, // Add the new route
            ],
          },
        ],
      },
    ],
  },
  { path: '/403', element: <Suspense fallback={<Spin />}><Forbidden /></Suspense> },
  { path: '*', element: <Suspense fallback={<Spin />}><NotFound /></Suspense> },
]);

export default router;