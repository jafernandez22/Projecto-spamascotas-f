import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import { authApi } from '../../api/endpoints';
import { useAuthStore } from '../../store/authStore';
import AuthLayout from '../../components/AuthLayout';
import { Button, Input, Alert } from '../../components/ui';
import type { LoginResponse, UserData } from '../../types';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, setRequires2FA } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState('');
  const [tab, setTab] = useState<'password' | 'code'>('password');

  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState('');
  const [sendingCode, setSendingCode] = useState(false);

  const redirectByRole = (rol: string) => {
    const routes: Record<string, string> = {
      ADMIN: '/admin',
      RECEPCION: '/recepcion',
      GROOMER: '/groomer',
      CLIENTE: '/cliente',
    };
    navigate(routes[rol] ?? '/login');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setDebugInfo('');
    setLoading(true);
    try {
      const res = await authApi.login(email, password);
      const data: LoginResponse = res.data;

      // Debug: mostrar exactamente qué devuelve el backend
      console.log('Login response:', data);
      setDebugInfo(`Respuesta del backend: ${JSON.stringify(data)}`);

      if (data.requiere2FA) {
        setRequires2FA(email, password);
        navigate('/auth/2fa');
        return;
      }

      if (data.token && data.user) {
        login(data.token, data.user);
        redirectByRole(data.user.rol);
      } else {
        setError('Respuesta inesperada del servidor');
      }
    } catch (err: unknown) {
      console.error('Login error:', err);
      const e = err as { response?: { status?: number; data?: { message?: string } }; message?: string };
      const serverMsg = e.response?.data?.message;
      if (!e.response) {
        setError('No se pudo conectar con el servidor. ¿Está corriendo el backend?');
      } else {
        setError(serverMsg || `Error ${e.response.status}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendCode = async () => {
    if (!email) { setError('Ingresa tu email primero'); return; }
    setSendingCode(true); setError('');
    try {
      await authApi.sendCode(email);
      setCodeSent(true);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || 'Error al enviar el código');
    } finally { setSendingCode(false); }
  };

  const handleCodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await authApi.loginWithCode(email, code);
      const data: LoginResponse = res.data;

      if (data.token && data.user) {
        login(data.token, data.user);
        redirectByRole(data.user.rol);
      } else {
        setError('Respuesta inesperada del servidor');
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setError(e.response?.data?.message || 'Código inválido o expirado');
    } finally { setLoading(false); }
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    flex: 1, padding: '8px', border: 'none', borderRadius: 'var(--radius-md)',
    background: active ? 'var(--bg-elevated)' : 'transparent',
    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
    fontWeight: active ? 600 : 400, fontSize: '0.875rem', transition: 'all var(--transition)',
  });

  return (
    <AuthLayout title="Bienvenido de vuelta" subtitle="Ingresa a tu cuenta para continuar">
      <div style={{ display: 'flex', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', padding: '4px', marginBottom: '24px', border: '1px solid var(--border)' }}>
        <button style={tabStyle(tab === 'password')} onClick={() => { setTab('password'); setError(''); setDebugInfo(''); }}>Contraseña</button>
        <button style={tabStyle(tab === 'code')} onClick={() => { setTab('code'); setError(''); setDebugInfo(''); }}>Código por email</button>
      </div>

      {error && <Alert type="error" message={error} />}

      {/* Debug panel - muestra la respuesta cruda del backend */}
      {debugInfo && (
        <div style={{ margin: '12px 0', padding: '10px 12px', background: 'var(--bg-elevated)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
          <AlertCircle size={14} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '4px', fontWeight: 600 }}>RESPUESTA DEL BACKEND (debug)</p>
            <code style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>{debugInfo}</code>
          </div>
        </div>
      )}

      <div style={{ marginTop: (error || debugInfo) ? '12px' : 0 }} />

      {tab === 'password' ? (
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="tu@email.com" required icon={<Mail size={15} />} />
          <Input label="Contraseña" type={showPwd ? 'text' : 'password'} value={password}
            onChange={e => setPassword(e.target.value)} placeholder="••••••••" required
            icon={<Lock size={15} />}
            rightIcon={<span onClick={() => setShowPwd(!showPwd)} style={{ cursor: 'pointer' }}>{showPwd ? <EyeOff size={15} /> : <Eye size={15} />}</span>} />
          <Button type="submit" loading={loading} fullWidth size="lg" style={{ marginTop: '4px' }}>
            Iniciar sesión
          </Button>
        </form>
      ) : (
        <form onSubmit={handleCodeLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="tu@email.com" required icon={<Mail size={15} />} />
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleSendCode} loading={sendingCode} style={{ height: '40px', whiteSpace: 'nowrap' }}>
              {codeSent ? 'Reenviar' : 'Enviar código'}
            </Button>
          </div>
          {codeSent && (
            <Input label="Código de acceso" value={code} onChange={e => setCode(e.target.value)}
              placeholder="6 dígitos" maxLength={6} required />
          )}
          {codeSent && (
            <Button type="submit" loading={loading} fullWidth size="lg">Ingresar con código</Button>
          )}
        </form>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '20px 0' }}>
        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>o</span>
        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
      </div>

      <Button variant="ghost" fullWidth onClick={authApi.googleOAuth} style={{ gap: '10px' }}>
        <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
        Continuar con Google
      </Button>

      <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
        ¿No tienes cuenta?{' '}
        <Link to="/register" style={{ color: 'var(--accent)', fontWeight: 500 }}>Registrarse</Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
