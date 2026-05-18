import React, { useEffect, useState, useCallback } from 'react';
import { Search, Filter, RefreshCw } from 'lucide-react';
import { adminApi } from '../../api/endpoints';
import { Button, Input, Select, Table, Alert, Badge } from '../../components/ui';
import type { AuditLog, PaginatedResponse } from '../../types';

const ACTIONS = ['LOGIN', 'LOGOUT', 'REGISTER', 'CREATE_USER', 'UPDATE_USER', 'ACTIVATE_USER', 'DEACTIVATE_USER', 'LOGIN_2FA'];

const LogsPage: React.FC = () => {
  const [data, setData] = useState<PaginatedResponse<AuditLog> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accion, setAccion] = useState('');
  const [fecha, setFecha] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  const fetchLogs = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await adminApi.getLogs({ accion: accion || undefined, fecha: fecha || undefined, page, size: 20 });
      setData(res.data);
    } catch { setError('Error al cargar los logs'); }
    finally { setLoading(false); }
  }, [accion, fecha, page]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const actionColor = (a: string): 'success' | 'error' | 'warning' | 'info' | 'default' => {
    if (['LOGIN', 'LOGIN_2FA'].includes(a)) return 'success';
    if (['LOGOUT'].includes(a)) return 'default';
    if (['DEACTIVATE_USER'].includes(a)) return 'error';
    if (['CREATE_USER', 'REGISTER'].includes(a)) return 'info';
    return 'warning';
  };

  const filteredData = search
    ? (data?.content || []).filter(l =>
        (l.usuarioEmail || '').toLowerCase().includes(search.toLowerCase()) ||
        (l.rol || '').toLowerCase().includes(search.toLowerCase()) ||
        l.accion.toLowerCase().includes(search.toLowerCase()))
    : (data?.content || []);

  const columns = [
    {
      key: 'fecha', header: 'Fecha/Hora', width: '160px',
      render: (l: AuditLog) => (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
          {new Date(l.fecha).toLocaleString('es-BO', { dateStyle: 'short', timeStyle: 'short' })}
        </span>
      ),
    },
    {
      key: 'accion', header: 'Acción', width: '200px',
      render: (l: AuditLog) => <Badge label={l.accion} color={actionColor(l.accion)} />,
    },
    { key: 'usuarioEmail', header: 'Usuario' },
    {
      key: 'rol', header: 'Rol',
      render: (l: AuditLog) => {
        const colors: Record<string, 'warning' | 'info' | 'success' | 'default'> = {
          ADMIN: 'warning', RECEPCION: 'info', GROOMER: 'success', CLIENTE: 'default',
        };
        return l.rol ? <Badge label={l.rol} color={colors[l.rol] || 'default'} /> : <span style={{ color: 'var(--text-muted)' }}>—</span>;
      },
    },
    {
      key: 'detalles', header: 'Detalles',
      render: (l: AuditLog) => (
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '300px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {l.detalles || '—'}
        </span>
      ),
    },
    {
      key: 'ip', header: 'IP / Navegador', width: '200px',
      render: (l: AuditLog) => (
        <div style={{ fontSize: '0.75rem', lineHeight: '1.4' }}>
          <span style={{ fontFamily: 'monospace', color: 'var(--text-muted)', display: 'block' }}>{l.ip || '—'}</span>
          <span style={{ color: 'var(--text-secondary)', wordBreak: 'break-word' }}>{l.userAgent || '—'}</span>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '4px' }}>Logs de Auditoría</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {data ? `${data.totalElements} registros encontrados` : 'Cargando...'}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={fetchLogs} style={{ gap: '6px' }}>
          <RefreshCw size={14} /> Actualizar
        </Button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <Input placeholder="Buscar por email, rol o acción..." value={search}
            onChange={e => setSearch(e.target.value)} icon={<Search size={15} />} />
        </div>
        <div style={{ minWidth: '180px' }}>
          <Select value={accion} onChange={e => { setAccion(e.target.value); setPage(0); }}
            options={[{ value: '', label: 'Todas las acciones' }, ...ACTIONS.map(a => ({ value: a, label: a }))]} />
        </div>
        <div style={{ minWidth: '160px' }}>
          <Input type="date" value={fecha} onChange={e => { setFecha(e.target.value); setPage(0); }}
            icon={<Filter size={15} />} />
        </div>
        {(accion || fecha || search) && (
          <Button variant="ghost" size="sm" onClick={() => { setAccion(''); setFecha(''); setSearch(''); setPage(0); }}>
            Limpiar filtros
          </Button>
        )}
      </div>

      {error && <><Alert type="error" message={error} /><div style={{ height: '16px' }} /></>}

      <Table<AuditLog>
        columns={columns as Parameters<typeof Table<AuditLog>>[0]['columns']}
        data={filteredData}
        loading={loading}
        emptyMessage="No hay logs que coincidan con los filtros"
      />

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
          <Button size="sm" variant="ghost" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Anterior</Button>
          <span style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '0 12px' }}>
            Página {page + 1} de {data.totalPages}
          </span>
          <Button size="sm" variant="ghost" disabled={page >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}>Siguiente →</Button>
        </div>
      )}
    </div>
  );
};

export default LogsPage;
