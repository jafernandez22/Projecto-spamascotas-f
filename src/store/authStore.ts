import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Role = 'ADMIN' | 'RECEPCION' | 'GROOMER' | 'CLIENTE';

export interface User {
  id: number;
  nombre: string;
  email: string;
  rol: Role;
  activo: boolean;
}

interface AuthState {
  token: string | null;
  user: User | null;
  requires2FA: boolean;
  pendingEmail: string | null;
  pendingPassword: string | null;
  login: (token: string, user: User) => void;
  setRequires2FA: (email: string, password: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      requires2FA: false,
      pendingEmail: null,
      pendingPassword: null,

      login: (token, user) =>
        set({ token, user, requires2FA: false, pendingEmail: null, pendingPassword: null }),

      setRequires2FA: (email, password) =>
        set({ requires2FA: true, pendingEmail: email, pendingPassword: password }),

      logout: () =>
        set({ token: null, user: null, requires2FA: false, pendingEmail: null, pendingPassword: null }),
    }),
    { name: 'auth-storage' }
  )
);
