import React, { useState } from 'react';
import { User, Mail, Lock, Phone, Eye, EyeOff, CheckCircle, FileText, MapPin, Briefcase, Clock } from 'lucide-react';
import { adminApi } from '../../api/endpoints';
import { Button, Input, Select, Card, Alert } from '../../components/ui';
import PasswordStrengthMeter from '../../components/PasswordStrengthMeter';

type Mode = 'personal' | 'cliente';

const CrearUsuarioPage: React.FC = () => {
  const [mode, setMode] = useState<Mode>('personal');
  const [form, setForm] = useState({ nombre: '', email: '', password: '', telefono: '', ci: '', direccion: '', rol: 'RECEPCION' as 'RECEPCION' | 'GROOMER', especialidad: '', turno: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setError(''); setSuccess('');
  };

  const reset = () => setForm({ nombre: '', email: '', password: '', telefono: '', ci: '', direccion: '', rol: 'RECEPCION', especialidad: '', turno: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      if (mode === 'personal') {
        await adminApi.createPersonal({
          nombre: form.nombre, email: form.email, password: form.password,
          rol: form.rol, telefono: form.telefono || undefined,
          ci: form.ci || undefined, direccion: form.direccion || undefined,
          especialidad: form.especialidad || undefined, turno: form.turno || undefined,
        });
        setSuccess(`${form.rol === 'GROOMER' ? 'Groomer' : 'Recepcionista'} "${form.nombre}" creado exitosamente`);
      } else {
        await adminApi.createCliente({
          nombre: form.nombre, email: form.email, password: form.password,
          telefono: form.telefono || undefined,
          ci: form.ci || undefined, direccion: form.direccion || undefined,
        });
        setSuccess(`Cliente "${form.nombre}" creado exitosamente`);
      }
      reset();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || 'Error al crear el usuario');
    } finally { setLoading(false); }
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    flex: 1, padding: '10px', border: 'none', borderRadius: 'var(--radius-md)',
    background: active ? 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)' : 'transparent',
    color: active ? '#0a0a0f' : 'var(--text-secondary)',
    fontWeight: active ? 600 : 400, fontSize: '0.9rem', transition: 'all var(--transition)',
  });

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.6rem', marginBottom: '6px' }}>Crear Usuario</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Registra personal o clientes manualmente</p>
      </div>

      <div style={{ maxWidth: '540px' }}>
        {/* Mode tabs */}
        <div style={{ display: 'flex', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '4px', marginBottom: '24px', border: '1px solid var(--border)', gap: '4px' }}>
          <button style={tabStyle(mode === 'personal')} onClick={() => { setMode('personal'); setError(''); setSuccess(''); reset(); }}>
            👔 Personal
          </button>
          <button style={tabStyle(mode === 'cliente')} onClick={() => { setMode('cliente'); setError(''); setSuccess(''); reset(); }}>
            🐶 Cliente
          </button>
        </div>

        {error && <><Alert type="error" message={error} /><div style={{ height: '16px' }} /></>}
        {success && (
          <div style={{ background: 'var(--success-bg)', border: '1px solid rgba(76,175,130,0.3)', borderRadius: 'var(--radius-md)', padding: '14px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CheckCircle size={18} style={{ color: 'var(--success)', flexShrink: 0 }} />
            <span style={{ color: 'var(--success)', fontSize: '0.875rem' }}>{success}</span>
          </div>
        )}

        <Card>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input label="Nombre completo" value={form.nombre} onChange={set('nombre')}
              placeholder="Nombre completo" required icon={<User size={15} />} />
            <Input label="Email" type="email" value={form.email} onChange={set('email')}
              placeholder="correo@ejemplo.com" required icon={<Mail size={15} />} />
            <Input label="Teléfono (opcional)" type="tel" value={form.telefono} onChange={set('telefono')}
              placeholder="+591 000 00000" icon={<Phone size={15} />} />
            <Input label="CI (opcional)" value={form.ci} onChange={set('ci')}
              placeholder="Número de carnet" icon={<FileText size={15} />} />
            <Input label="Dirección (opcional)" value={form.direccion} onChange={set('direccion')}
              placeholder="Dirección" icon={<MapPin size={15} />} />

            {mode === 'personal' && (
              <>
                <Select label="Rol" value={form.rol}
                  onChange={e => setForm(f => ({ ...f, rol: e.target.value as 'RECEPCION' | 'GROOMER' }))}
                  options={[
                    { value: 'RECEPCION', label: 'Recepción' },
                    { value: 'GROOMER', label: 'Groomer' },
                  ]} />
                {form.rol === 'GROOMER' && (
                  <>
                    <Input label="Especialidad" value={form.especialidad} onChange={set('especialidad')}
                      placeholder="Ej: Corte, Baño, Uñas" icon={<Briefcase size={15} />} />
                    <Select label="Turno" value={form.turno}
                      onChange={e => setForm(f => ({ ...f, turno: e.target.value }))}
                      options={[
                        { value: '', label: 'Seleccionar turno' },
                        { value: 'MAÑANA', label: 'Mañana' },
                        { value: 'TARDE', label: 'Tarde' },
                        { value: 'COMPLETO', label: 'Completo' },
                      ]} />
                  </>
                )}
              </>
            )}

            <div>
              <Input label="Contraseña temporal" type={showPwd ? 'text' : 'password'} value={form.password}
                onChange={set('password')} placeholder="Contraseña temporal" required icon={<Lock size={15} />}
                rightIcon={<span onClick={() => setShowPwd(!showPwd)}>{showPwd ? <EyeOff size={15} /> : <Eye size={15} />}</span>} />
              <PasswordStrengthMeter password={form.password} />
            </div>

            <div style={{ display: 'flex', gap: '10px', paddingTop: '8px' }}>
              <Button type="button" variant="ghost" onClick={reset} style={{ flex: 1 }}>Limpiar</Button>
              <Button type="submit" loading={loading} style={{ flex: 2 }}>
                Crear {mode === 'personal' ? (form.rol === 'GROOMER' ? 'Groomer' : 'Recepcionista') : 'Cliente'}
              </Button>
            </div>
          </form>
        </Card>

        <Card style={{ marginTop: '16px', background: 'var(--bg-elevated)' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.7' }}>
            <strong style={{ color: 'var(--text-secondary)' }}>Nota:</strong>{' '}
            {mode === 'personal'
              ? 'El personal recibirá un email con sus credenciales. Se le pedirá cambiar la contraseña en su primer ingreso.'
              : 'El cliente recibirá un email de activación. Podrá gestionar sus mascotas y agendar citas desde su panel.'}
          </p>
        </Card>
      </div>
    </div>
  );
};

export default CrearUsuarioPage;
