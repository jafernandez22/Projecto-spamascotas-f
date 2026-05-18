import React, { useEffect, useState, useCallback } from 'react';
import { Search, UserPlus, RefreshCw, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/endpoints';
import { Button, Input, Select, Badge, Table, Modal, Alert, Spinner } from '../../components/ui';
import type { Usuario, PaginatedResponse } from '../../types';

const PAGE_SIZE = 10;

const UsuariosPage: React.FC = () => {
  const [data, setData] = useState<PaginatedResponse<Usuario> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [rolFilter, setRolFilter] = useState('');
  const [page, setPage] = useState(0);
  const [confirmModal, setConfirmModal] = useState<{ open: boolean; user: Usuario | null }>({ open: false, user: null });
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; user: Usuario | null }>({ open: false, user: null });
  const [toggling, setToggling] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await adminApi.getUsuarios({ page, size: PAGE_SIZE, rol: rolFilter || undefined, search: search || undefined });
      setData(res.data);
    } catch { setError('Error al cargar usuarios'); }
    finally { setLoading(false); }
  }, [page, rolFilter, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleStatus = async () => {
    if (!confirmModal.user) return;
    setToggling(true);
    try {
      await adminApi.updateUsuarioStatus(confirmModal.user.id, !confirmModal.user.activo);
      setConfirmModal({ open: false, user: null });
      fetchUsers();
    } catch { setError('Error al cambiar el estado'); }
    finally { setToggling(false); }
  };

  const handleDelete = async () => {
    if (!deleteModal.user) return;
    setDeleting(true);
    try {
      await adminApi.deleteUsuario(deleteModal.user.id);
      setDeleteModal({ open: false, user: null });
      fetchUsers();
    } catch { setError('Error al eliminar usuario'); }
    finally { setDeleting(false); }
  };

  const columns = [
    { key: 'nombre', header: 'Nombre' },
    { key: 'email', header: 'Email' },
    {
      key: 'rol', header: 'Rol',
      render: (u: Usuario) => {
        const colors = { ADMIN: 'warning', RECEPCION: 'info', GROOMER: 'success', CLIENTE: 'default' } as const;
        return <Badge label={u.rol} color={colors[u.rol as keyof typeof colors] || 'default'} />;
      },
    },
    {
      key: 'activo', header: 'Estado',
      render: (u: Usuario) => <Badge label={u.activo ? 'Activo' : 'Inactivo'} color={u.activo ? 'success' : 'error'} />,
    },
    {
      key: 'creadoEn', header: 'Registro',
      render: (u: Usuario) => new Date(u.creadoEn).toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
    {
      key: 'actions', header: '',
      render: (u: Usuario) => (
        <div style={{ display: 'flex', gap: '6px' }}>
          <Button size="sm" variant={u.activo ? 'danger' : 'outline'}
            onClick={() => setConfirmModal({ open: true, user: u })}>
            {u.activo ? 'Desactivar' : 'Activar'}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setDeleteModal({ open: true, user: u })}
            style={{ color: 'var(--danger)' }}>
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '4px' }}>Usuarios</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {data ? `${data.totalElements} usuarios en total` : 'Cargando...'}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={fetchUsers} style={{ gap: '6px' }}>
          <RefreshCw size={14} /> Actualizar
        </Button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <Input placeholder="Buscar por nombre o email..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(0); }} icon={<Search size={15} />} />
        </div>
        <div style={{ minWidth: '160px' }}>
          <Select value={rolFilter} onChange={e => { setRolFilter(e.target.value); setPage(0); }}
            options={[
              { value: '', label: 'Todos los roles' },
              { value: 'ADMIN', label: 'Admin' },
              { value: 'RECEPCION', label: 'Recepción' },
              { value: 'GROOMER', label: 'Groomer' },
              { value: 'CLIENTE', label: 'Cliente' },
            ]} />
        </div>
      </div>

      {error && <><Alert type="error" message={error} /><div style={{ height: '16px' }} /></>}

      <Table<Usuario>
        columns={columns as Parameters<typeof Table<Usuario>>[0]['columns']}
        data={data?.content || []}
        loading={loading}
        emptyMessage="No hay usuarios que coincidan con los filtros"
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

      {/* Confirm modal */}
      <Modal open={confirmModal.open} onClose={() => setConfirmModal({ open: false, user: null })}
        title={confirmModal.user?.activo ? 'Desactivar usuario' : 'Activar usuario'}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.6' }}>
          ¿Confirmas que deseas {confirmModal.user?.activo ? 'desactivar' : 'activar'} a{' '}
          <strong style={{ color: 'var(--text-primary)' }}>{confirmModal.user?.nombre}</strong>?
          {confirmModal.user?.activo && ' El usuario no podrá iniciar sesión.'}
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setConfirmModal({ open: false, user: null })}>Cancelar</Button>
          <Button variant={confirmModal.user?.activo ? 'danger' : 'primary'} loading={toggling} onClick={handleToggleStatus}>
            {confirmModal.user?.activo ? 'Sí, desactivar' : 'Sí, activar'}
          </Button>
        </div>
      </Modal>

      {/* Delete modal */}
      <Modal open={deleteModal.open} onClose={() => setDeleteModal({ open: false, user: null })}
        title="Eliminar usuario">
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.6' }}>
          ¿Confirmas que deseas eliminar a{' '}
          <strong style={{ color: 'var(--text-primary)' }}>{deleteModal.user?.nombre}</strong>?
          El usuario será desactivado permanentemente.
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <Button variant="ghost" onClick={() => setDeleteModal({ open: false, user: null })}>Cancelar</Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Sí, eliminar
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default UsuariosPage;
