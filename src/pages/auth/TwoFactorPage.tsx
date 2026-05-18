import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../../api/endpoints';
import { useAuthStore } from '../../store/authStore';
import AuthLayout from '../../components/AuthLayout';
import { Button, Alert } from '../../components/ui';
import type { LoginResponse } from '../../types';

const redirectByRole = (rol: string) => {
  const routes: Record<string, string> = {
    ADMIN: '/admin',
    RECEPCION: '/recepcion',
    GROOMER: '/groomer',
    CLIENTE: '/cliente',
  };
  window.location.href = routes[rol] ?? '/login';
};

export const TwoFactorPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, pendingEmail, pendingPassword, logout } = useAuthStore();
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => { inputRefs.current[0]?.focus(); }, []);

  if (!pendingEmail || !pendingPassword) { navigate('/login'); return null; }

  const handleChange = (i: number, v: string) => {
    if (!/^\d?$/.test(v)) return;
    const nd = [...digits]; nd[i] = v;
    setDigits(nd);
    if (v && i < 5) inputRefs.current[i + 1]?.focus();
    if (nd.every(d => d) && v) handleVerify(nd.join(''));
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) inputRefs.current[i - 1]?.focus();
  };

  const handleVerify = async (totpCode: string) => {
    setError(''); setLoading(true);
    try {
      const res = await authApi.login(pendingEmail, pendingPassword, totpCode);
      const data: LoginResponse = res.data;

      if (data.token && data.user) {
        login(data.token, data.user);
        redirectByRole(data.user.rol);
      } else {
        setError('Respuesta inesperada del servidor');
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || 'Código incorrecto');
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally { setLoading(false); }
  };

  const boxStyle: React.CSSProperties = {
    width: '52px', height: '60px', textAlign: 'center', fontSize: '1.5rem', fontWeight: 600,
    background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)', outline: 'none', transition: 'border-color var(--transition)',
  };

  return (
    <AuthLayout title="Verificación 2FA" subtitle={`Ingresa el código de tu app de autenticación`}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🔐</div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{pendingEmail}</p>
      </div>

      {error && <><Alert type="error" message={error} /><div style={{ height: '16px' }} /></>}

      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '24px' }}>
        {digits.map((d, i) => (
          <input key={i} ref={el => { inputRefs.current[i] = el; }} value={d} maxLength={1} inputMode="numeric"
            onChange={e => handleChange(i, e.target.value)} onKeyDown={e => handleKeyDown(i, e)}
            style={boxStyle}
            onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
        ))}
      </div>

      <Button fullWidth loading={loading} onClick={() => handleVerify(digits.join(''))} disabled={digits.some(d => !d)}>
        Verificar
      </Button>

      <Button variant="ghost" fullWidth onClick={logout} style={{ marginTop: '12px' }}>
        Cancelar y volver al login
      </Button>
    </AuthLayout>
  );
};

// ── OAuth2 Callback ──────────────────────────────────────────────────────────
export const OAuth2Callback: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [status, setStatus] = useState<'loading' | 'error'>('loading');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) { setStatus('error'); return; }
    authApi.getMe(token)
      .then(res => {
        if (res.data && token) {
          login(token, res.data);
          const routes: Record<string, string> = {
            ADMIN: '/admin', RECEPCION: '/recepcion',
            GROOMER: '/groomer', CLIENTE: '/cliente',
          };
          window.location.href = routes[res.data.rol] ?? '/login';
        } else {
          setStatus('error');
        }
      })
      .catch(() => setStatus('error'));
  }, []);

  return (
    <AuthLayout title="Iniciando sesión...">
      <div style={{ textAlign: 'center', padding: '32px 0' }}>
        {status === 'loading' ? (
          <>
            <div style={{ fontSize: '2.5rem', marginBottom: '16px', animation: 'pulse 1s infinite' }}>⏳</div>
            <p style={{ color: 'var(--text-secondary)' }}>Completando inicio de sesión...</p>
          </>
        ) : (
          <>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>❌</div>
            <h3 style={{ marginBottom: '12px' }}>Error al iniciar sesión</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>El enlace es inválido o expiró.</p>
            <Button fullWidth onClick={() => navigate('/login')}>Volver al login</Button>
          </>
        )}
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
    </AuthLayout>
  );
};

// ── Activate Account Page ─────────────────────────────────────────────────────
export const ActivatePage: React.FC = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) { setStatus('error'); return; }
    authApi.activate(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, []);

  return (
    <AuthLayout title="Activación de cuenta">
      <div style={{ textAlign: 'center', padding: '32px 0' }}>
        {status === 'loading' && (
          <>
            <div style={{ fontSize: '2.5rem', marginBottom: '16px', animation: 'pulse 1s infinite' }}>⏳</div>
            <p style={{ color: 'var(--text-secondary)' }}>Activando tu cuenta...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎉</div>
            <h3 style={{ marginBottom: '12px' }}>¡Cuenta activada!</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Tu cuenta está lista. Ya puedes iniciar sesión.</p>
            <Button fullWidth onClick={() => navigate('/login')}>Ir al login</Button>
          </>
        )}
        {status === 'error' && (
          <>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>❌</div>
            <h3 style={{ marginBottom: '12px' }}>Enlace inválido</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>El enlace expiró o es inválido. Solicita uno nuevo.</p>
            <Button variant="outline" fullWidth onClick={() => navigate('/login')}>Volver al login</Button>
          </>
        )}
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
    </AuthLayout>
  );
};
