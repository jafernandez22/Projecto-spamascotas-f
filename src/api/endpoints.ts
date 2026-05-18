import apiClient from './client';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const authApi = {
  login: (email: string, password: string, codigoTotp?: string) =>
    apiClient.post('/auth/login', { email, password, codigoTotp }),

  register: (data: { nombre: string; email: string; password: string; telefono?: string; ci?: string; direccion?: string }) =>
    apiClient.post('/auth/register', data),

  sendCode: (email: string) =>
    apiClient.post('/auth/send-code', { email }),

  loginWithCode: (email: string, codigo: string) =>
    apiClient.post('/auth/login-with-code', { email, codigo }),

  activate: (token: string) =>
    apiClient.get(`/auth/activate?token=${token}`),

  passwordStrength: (password: string) =>
    apiClient.get(`/auth/password-strength?password=${encodeURIComponent(password)}`),

  googleOAuth: () => {
    window.location.href = `${BASE}/auth/oauth2/authorization/google`;
  },

  getMe: (token: string) =>
    apiClient.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
};

export const adminApi = {
  getEstadisticas: () =>
    apiClient.get('/admin/estadisticas'),

  getUsuarios: (params?: { page?: number; size?: number; rol?: string; search?: string }) =>
    apiClient.get('/admin/usuarios', { params }),

  updateUsuarioStatus: (id: number, activo: boolean) =>
    apiClient.patch(`/admin/usuarios/${id}/status`, { activo }),

  deleteUsuario: (id: number) =>
    apiClient.delete(`/admin/usuarios/${id}`),

  createPersonal: (data: { nombre: string; email: string; password: string; rol: 'RECEPCION' | 'GROOMER'; telefono?: string; ci?: string; direccion?: string; especialidad?: string; turno?: string }) =>
    apiClient.post('/admin/personal', data),

  createCliente: (data: { nombre: string; email: string; password: string; telefono?: string; ci?: string; direccion?: string }) =>
    apiClient.post('/admin/clientes', data),

  getLogs: (params?: { accion?: string; fecha?: string; page?: number; size?: number; usuarioId?: number }) =>
    apiClient.get('/admin/logs', { params }),
};
