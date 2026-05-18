import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import { TwoFactorPage, ActivatePage, OAuth2Callback } from './pages/auth/TwoFactorPage';

import AdminDashboard from './pages/admin/DashboardPage';
import UsuariosPage from './pages/admin/UsuariosPage';
import CrearUsuarioPage from './pages/admin/CrearUsuarioPage';
import LogsPage from './pages/admin/LogsPage';

import PlaceholderPage from './pages/shared/PlaceholderPage';
import { useAuthStore } from './store/authStore';
import { authApi } from './api/endpoints';

const SessionValidator: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, user, logout } = useAuthStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!token || !user) { setReady(true); return; }
    authApi.getMe(token)
      .then(() => setReady(true))
      .catch(() => { logout(); setReady(true); });
  }, []);

  if (!ready) return null;
  return <>{children}</>;
};

const App: React.FC = () => (
  <BrowserRouter>
    <SessionValidator>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: 'var(--bg-card)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '10px' },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/auth/2fa" element={<TwoFactorPage />} />
        <Route path="/auth/activate" element={<ActivatePage />} />
        <Route path="/oauth2/callback" element={<OAuth2Callback />} />

        <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><AdminDashboard /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/usuarios" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><UsuariosPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/crear-personal" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><CrearUsuarioPage /></AdminLayout></ProtectedRoute>} />
        <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminLayout><LogsPage /></AdminLayout></ProtectedRoute>} />

        <Route path="/recepcion/*" element={<ProtectedRoute allowedRoles={['RECEPCION']}><PlaceholderPage role="recepcion" /></ProtectedRoute>} />
        <Route path="/groomer/*" element={<ProtectedRoute allowedRoles={['GROOMER']}><PlaceholderPage role="groomer" /></ProtectedRoute>} />
        <Route path="/cliente/*" element={<ProtectedRoute allowedRoles={['CLIENTE']}><PlaceholderPage role="cliente" /></ProtectedRoute>} />

        <Route path="/unauthorized" element={<PlaceholderPage role="unauthorized" />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </SessionValidator>
  </BrowserRouter>
);

export default App;
