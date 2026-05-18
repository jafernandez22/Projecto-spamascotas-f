import React, { useEffect, useState } from 'react';
import { Users, UserCheck, UserX, ShieldCheck, Activity } from 'lucide-react';
import { adminApi } from '../../api/endpoints';
import { Card, Spinner, Alert } from '../../components/ui';
import type { EstadisticasResponse } from '../../types';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  sublabel?: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, color, sublabel }) => (
  <Card style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>{label}</p>
        <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'DM Sans, sans-serif' }}>{value}</p>
        {sublabel && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{sublabel}</p>}
      </div>
      <div style={{ padding: '10px', borderRadius: 'var(--radius-md)', background: `${color}18`, border: `1px solid ${color}30` }}>
        <span style={{ color }}>{icon}</span>
      </div>
    </div>
  </Card>
);

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<EstadisticasResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.getEstadisticas()
      .then(res => setStats(res.data))
      .catch(() => setError('No se pudieron cargar las estadísticas'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
      <Spinner size={32} />
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.6rem', marginBottom: '6px' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Resumen general del sistema</p>
      </div>

      {error && <><Alert type="error" message={error} /><div style={{ height: '20px' }} /></>}

      {stats && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
            <StatCard icon={<Users size={20} />} label="Total usuarios" value={stats.totalUsuarios} color="var(--info)" />
            <StatCard icon={<UserCheck size={20} />} label="Activos" value={stats.usuariosActivos} color="var(--success)" sublabel={`${Math.round((stats.usuariosActivos / stats.totalUsuarios) * 100) || 0}% del total`} />
            <StatCard icon={<UserX size={20} />} label="Inactivos" value={stats.usuariosInactivos} color="var(--error)" />
            <StatCard icon={<ShieldCheck size={20} />} label="Clientes" value={stats.totalClientes} color="var(--accent)" />
          </div>

          {/* Por rol */}
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <Activity size={18} style={{ color: 'var(--accent)' }} />
              <h3 style={{ fontSize: '1rem' }}>Distribución por rol</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(stats.porRol || {}).map(([rol, count]) => {
                const pct = stats.totalUsuarios ? Math.round((count / stats.totalUsuarios) * 100) : 0;
                const colors: Record<string, string> = { ADMIN: 'var(--accent)', RECEPCION: 'var(--info)', GROOMER: 'var(--success)', CLIENTE: 'var(--text-secondary)' };
                return (
                  <div key={rol}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{rol.toLowerCase()}</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{count} ({pct}%)</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--bg-elevated)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: colors[rol] || 'var(--text-muted)', borderRadius: '3px', transition: 'width 0.8s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
