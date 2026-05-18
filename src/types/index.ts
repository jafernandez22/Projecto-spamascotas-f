export interface UserData {
  id: number;
  nombre: string;
  email: string;
  rol: 'ADMIN' | 'RECEPCION' | 'GROOMER' | 'CLIENTE';
  activo: boolean;
}

export interface LoginResponse {
  token?: string;
  tipo?: string;
  rol?: 'ADMIN' | 'RECEPCION' | 'GROOMER' | 'CLIENTE';
  email?: string;
  requiere2FA?: boolean;
  user?: UserData;
  message?: string;
}

export interface PasswordStrengthResponse {
  score: number;
  label: string;
  suggestions?: string[];
}

export interface EstadisticasResponse {
  totalUsuarios: number;
  totalClientes: number;
  totalPersonal: number;
  totalAdmins: number;
  usuariosActivos: number;
  usuariosInactivos: number;
  porRol: Record<string, number>;
}

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  activo: boolean;
  creadoEn: string;
  telefono?: string;
  [key: string]: unknown;
}

export interface AuditLog {
  id: number;
  accion: string;
  usuarioEmail: string | null;
  usuarioId: number | null;
  rol: string | null;
  detalles?: string;
  ip?: string;
  userAgent?: string;
  fecha: string;
  [key: string]: unknown;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
