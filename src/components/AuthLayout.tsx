import React from 'react';

interface Props {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const AuthLayout: React.FC<Props> = ({ children, title, subtitle }) => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'stretch',
    background: 'var(--bg-base)',
  }}>
    {/* Left decorative panel */}
    <div style={{
      display: 'none', flex: '0 0 420px',
      background: 'linear-gradient(160deg, #111118 0%, #16161f 40%, #1a1510 100%)',
      borderRight: '1px solid var(--border)', position: 'relative', overflow: 'hidden',
    }} className="auth-deco">
      {/* Decorative circles */}
      <div style={{ position: 'absolute', top: '-80px', left: '-80px', width: '300px', height: '300px', borderRadius: '50%', border: '1px solid rgba(201,168,76,0.08)', background: 'radial-gradient(circle, rgba(201,168,76,0.04) 0%, transparent 70%)' }} />
      <div style={{ position: 'absolute', bottom: '80px', right: '-60px', width: '240px', height: '240px', borderRadius: '50%', border: '1px solid rgba(201,168,76,0.06)', background: 'radial-gradient(circle, rgba(201,168,76,0.03) 0%, transparent 70%)' }} />
      
      <div style={{ position: 'absolute', bottom: '80px', left: '40px', right: '40px' }}>
        <div style={{ fontSize: '2.8rem', marginBottom: '16px' }}>🐾</div>
        <h2 style={{ fontSize: '1.8rem', color: 'var(--text-primary)', marginBottom: '12px', fontFamily: 'Playfair Display, serif' }}>
          Pawfect<br /><span style={{ color: 'var(--accent)' }}>Grooming</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.7' }}>
          Sistema de gestión para tu salon de estética canina. Administra citas, personal y clientes en un solo lugar.
        </p>
      </div>
    </div>

    {/* Right form panel */}
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 20px', overflowY: 'auto' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '2rem', marginBottom: '12px' }}>🐾</div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '8px', color: 'var(--text-primary)' }}>{title}</h1>
          {subtitle && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>

    <style>{`
      @media (min-width: 900px) { .auth-deco { display: flex !important; align-items: flex-end; padding: 40px; } }
    `}</style>
  </div>
);

export default AuthLayout;
