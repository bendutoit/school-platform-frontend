import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { AdminPage } from './pages/AdminPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

export const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/unauthorized" element={<UnauthorizedPage />} />
    
    {/* Routes protégées pour tous les utilisateurs authentifiés */}
    <Route 
      path="/dashboard" 
      element={
        <ProtectedRoute>
          <DashboardPage />
        </ProtectedRoute>
      } 
    />
    
    {/* Route admin accessible uniquement aux administrateurs */}
    <Route 
      path="/admin" 
      element={
        <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}>
          <AdminPage />
        </ProtectedRoute>
      } 
    />
    
    {/* Redirection par défaut */}
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    
    {/* Optionnel : Route pour les pages non trouvées */}
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);