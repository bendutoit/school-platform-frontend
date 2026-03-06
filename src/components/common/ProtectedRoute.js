import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { state, hasAnyRole } = useAuth();
  const location = useLocation();

  if (state.isLoading) return <div>Loading...</div>;
  if (!state.isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (allowedRoles.length && !hasAnyRole(allowedRoles)) return <Navigate to="/unauthorized" replace />;

  return children;
};