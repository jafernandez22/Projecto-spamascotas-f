import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui';

const comingSoon: Record<string, { icon: string; label: string; desc: string }> = {
  recepcion: { icon: '📋', label: 'Panel de Recepción', desc: 'Gestión de citas, check-in de mascotas y atención al cliente.' },
  groomer: { icon: '✂️', label: 'Panel de Groomer', desc: 'Cola de trabajo, historial de grooming y seguimiento de mascotas.' },
  cliente: { icon: '🐾', label: 'Mi Portal', desc: 'Mis mascotas, mis citas y mi historial de servicios.' },
  unauthorized: { icon: '🔒', label: 'Sin acceso', desc: 'No tienes permiso para ver esta página.' },
};

const PlaceholderPage: React.FC<{ role?: 'recepcion' | 'groomer' | 'cliente' | 'unauthorized' }> = ({ role = 'unauthorized' }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const info = comingSoon[role];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
      <div style={{ textAlign: 'center', maxWidth: '440px' }}>
        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>{info.icon}</div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '12px', color: 'var(--text-primary)' }}>{info.label}</h1>
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '32px' }}>{info.desc}</p>

        {role !== 'unauthorized' && (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--accent)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: '24px' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600, marginBottom: '4px' }}>🚧 En desarrollo</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Este panel está en construcción. Los endpoints <code style={{ background: 'var(--bg-elevated)', padding: '1px 5px', borderRadius: '4px', color: 'var(--text-secondary)' }}>/{role}/**</code> ya están disponibles en el backend.
            </p>
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          {user?.rol === 'ADMIN' && <Button variant="outline" onClick={() => navigate('/admin')}>Ir al Admin</Button>}
          <Button variant="ghost" onClick={() => { logout(); navigate('/login'); }}>Cerrar sesión</Button>
        </div>
      </div>
    </div>
  );
};

export default PlaceholderPage;
