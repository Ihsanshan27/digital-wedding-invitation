import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import UsersPage from './pages/UsersPage';
import OrdersPage from './pages/OrdersPage';
import ClientPortalPage from './pages/ClientPortalPage';
import CheckInPage from './pages/CheckInPage';
import InvitationPage from './pages/InvitationPage';
import { ProtectedRoute } from '@/components/ui/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/admin/users" element={<UsersPage />} />
      <Route path="/admin/orders" element={<OrdersPage />} />
      <Route path="/client-portal" element={<ClientPortalPage />} />
      {/* Meja Penerima Tamu / QR Check-in System (auth required) */}
      <Route
        path="/check-in/:slug"
        element={
          <ProtectedRoute>
            <CheckInPage />
          </ProtectedRoute>
        }
      />
      {/* Dynamic Invitation slug :slug */}
      <Route path="/:slug" element={<InvitationPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
