import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, FileText, MapPin } from 'lucide-react';
import { authApi } from '../../api/endpoints';
import AuthLayout from '../../components/AuthLayout';
import { Button, Input, Alert } from '../../components/ui';
import PasswordStrengthMeter from '../../components/PasswordStrengthMeter';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', email: '', password: '', confirmPassword: '', telefono: '', ci: '', direccion: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError('Las contraseñas no coinciden'); return; }
    setError(''); setLoading(true);
    try {
      await authApi.register({ nombre: form.nombre, email: form.email, password: form.password, telefono: form.telefono || undefined, ci: form.ci || undefined, direccion: form.direccion || undefined });
      setSuccess(true);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || 'Error al registrar');
    } finally { setLoading(false); }
  };

  if (success) return (
    <AuthLayout title="¡Revisa tu email!" subtitle="Casi listo...">
      <div style={{ textAlign: 'center', padding: '32px 0' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📬</div>
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', marginBottom: '24px' }}>
          Te enviamos un enlace de activación a <strong style={{ color: 'var(--text-primary)' }}>{form.email}</strong>.
          Revisa tu bandeja de entrada (y spam) para activar tu cuenta.
        </p>
        <Button variant="outline" onClick={() => navigate('/login')} fullWidth>Ir al login</Button>
      </div>
    </AuthLayout>
  );

  return (
    <AuthLayout title="Crear cuenta" subtitle="Únete a Pawfect Grooming">
      {error && <><Alert type="error" message={error} /><div style={{ height: '16px' }} /></>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Input label="Nombre completo" value={form.nombre} onChange={set('nombre')}
          placeholder="Tu nombre" required icon={<User size={15} />} />
        <Input label="Email" type="email" value={form.email} onChange={set('email')}
          placeholder="tu@email.com" required icon={<Mail size={15} />} />
        <Input label="Teléfono (opcional)" type="tel" value={form.telefono} onChange={set('telefono')}
          placeholder="+591 000 00000" icon={<Phone size={15} />} />
        <Input label="CI (opcional)" value={form.ci} onChange={set('ci')}
          placeholder="Número de carnet" icon={<FileText size={15} />} />
        <Input label="Dirección (opcional)" value={form.direccion} onChange={set('direccion')}
          placeholder="Tu dirección" icon={<MapPin size={15} />} />

        <div>
          <Input label="Contraseña" type={showPwd ? 'text' : 'password'} value={form.password}
            onChange={set('password')} placeholder="Mínimo 8 caracteres" required
            icon={<Lock size={15} />}
            rightIcon={<span onClick={() => setShowPwd(!showPwd)}>{showPwd ? <EyeOff size={15} /> : <Eye size={15} />}</span>} />
          <PasswordStrengthMeter password={form.password} />
        </div>

        <Input label="Confirmar contraseña" type="password" value={form.confirmPassword}
          onChange={set('confirmPassword')} placeholder="Repite tu contraseña" required
          icon={<Lock size={15} />}
          error={form.confirmPassword && form.password !== form.confirmPassword ? 'Las contraseñas no coinciden' : undefined} />

        <Button type="submit" loading={loading} fullWidth size="lg" style={{ marginTop: '8px' }}>
          Crear cuenta
        </Button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
        ¿Ya tienes cuenta? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 500 }}>Iniciar sesión</Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
