// src/routes.js
import React from 'react';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import LeaveForm from './pages/LeaveForm';
import LeaveHistory from './pages/LeaveHistory';
import Approvals from './pages/Approvals';
import ProtectedRoute from './components/ProtectedRoute';

const routes = [
  { path: '/', element: <LoginPage /> },
  {
    path: '/dashboard',
    element: <ProtectedRoute><Dashboard /></ProtectedRoute>,
  },
  {
    path: '/apply-leave',
    element: <ProtectedRoute><LeaveForm /></ProtectedRoute>,
  },
  {
    path: '/leave-history',
    element: <ProtectedRoute><LeaveHistory /></ProtectedRoute>,
  },
  {
    path: '/approvals',
    element: <ProtectedRoute><Approvals /></ProtectedRoute>,
  },
];

export default routes;
