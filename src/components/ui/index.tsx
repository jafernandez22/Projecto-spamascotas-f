import React from 'react';

// ── Button ──────────────────────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary', size = 'md', loading, fullWidth, children, disabled, style, ...props
}) => {
  const base: React.CSSProperties = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    border: 'none', borderRadius: 'var(--radius-md)', fontWeight: 500, letterSpacing: '0.01em',
    transition: 'all var(--transition)', cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1, width: fullWidth ? '100%' : undefined,
    ...(size === 'sm' ? { padding: '6px 14px', fontSize: '0.8125rem' } :
       size === 'lg' ? { padding: '14px 28px', fontSize: '1rem' } :
                      { padding: '10px 20px', fontSize: '0.9rem' }),
    ...(variant === 'primary' ? {
      background: 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dark) 100%)',
      color: '#0a0a0f', boxShadow: '0 2px 12px rgba(201,168,76,0.3)',
    } : variant === 'ghost' ? {
      background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)',
    } : variant === 'danger' ? {
      background: 'var(--error-bg)', color: 'var(--error)', border: '1px solid rgba(232,92,92,0.3)',
    } : {
      background: 'transparent', color: 'var(--accent)', border: '1px solid var(--accent)',
    }),
    ...style,
  };
  return (
    <button style={base} disabled={disabled || loading} {...props}>
      {loading && <Spinner size={14} />}
      {children}
    </button>
  );
};

// ── Input ────────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, icon, rightIcon, style, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    {label && <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>}
    <div style={{ position: 'relative' }}>
      {icon && (
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
          {icon}
        </span>
      )}
      <input
        style={{
          width: '100%', background: 'var(--bg-elevated)', border: `1px solid ${error ? 'var(--error)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: icon ? '10px 12px 10px 38px' : '10px 12px',
          paddingRight: rightIcon ? '40px' : '12px', outline: 'none', transition: 'border-color var(--transition)',
          ...style,
        }}
        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--error)' : 'var(--border)'}
        {...props}
      />
      {rightIcon && (
        <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex', cursor: 'pointer' }}>
          {rightIcon}
        </span>
      )}
    </div>
    {error && <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{error}</span>}
  </div>
);

// ── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({ label, error, options, style, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    {label && <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>}
    <select
      style={{
        width: '100%', background: 'var(--bg-elevated)', border: `1px solid ${error ? 'var(--error)' : 'var(--border)'}`,
        borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', padding: '10px 12px',
        outline: 'none', appearance: 'none', cursor: 'pointer', ...style,
      }}
      {...props}
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    {error && <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>{error}</span>}
  </div>
);

// ── Card ─────────────────────────────────────────────────────────────────────
export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; className?: string }> = ({ children, style, className }) => (
  <div className={className} style={{
    background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
    padding: '24px', boxShadow: 'var(--shadow-md)', ...style,
  }}>
    {children}
  </div>
);

// ── Badge ─────────────────────────────────────────────────────────────────────
interface BadgeProps { label: string; color?: 'success' | 'error' | 'warning' | 'info' | 'default'; }
export const Badge: React.FC<BadgeProps> = ({ label, color = 'default' }) => {
  const colors = {
    success: { bg: 'var(--success-bg)', text: 'var(--success)', border: 'rgba(76,175,130,0.3)' },
    error: { bg: 'var(--error-bg)', text: 'var(--error)', border: 'rgba(232,92,92,0.3)' },
    warning: { bg: 'var(--warning-bg)', text: 'var(--warning)', border: 'rgba(232,168,76,0.3)' },
    info: { bg: 'var(--info-bg)', text: 'var(--info)', border: 'rgba(92,154,232,0.3)' },
    default: { bg: 'var(--bg-elevated)', text: 'var(--text-secondary)', border: 'var(--border)' },
  };
  const c = colors[color];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '2px 10px', borderRadius: '20px',
      fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.03em',
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
    }}>{label}</span>
  );
};

// ── Spinner ───────────────────────────────────────────────────────────────────
export const Spinner: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    <path d="M12 2a10 10 0 0 1 10 10" style={{ animation: 'spin 0.8s linear infinite', transformOrigin: '12px 12px' }} />
  </svg>
);

// ── Modal ─────────────────────────────────────────────────────────────────────
interface ModalProps { open: boolean; onClose: () => void; title: string; children: React.ReactNode; width?: number; }
export const Modal: React.FC<ModalProps> = ({ open, onClose, title, children, width = 480 }) => {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)',
        width: '100%', maxWidth: width, boxShadow: 'var(--shadow-lg)', animation: 'modalIn 0.2s ease',
      }}>
        <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.96) translateY(8px)}to{opacity:1;transform:none}}`}</style>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '1.1rem', fontFamily: 'Playfair Display, serif' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.2rem', padding: '4px 8px', borderRadius: 'var(--radius-sm)' }}>✕</button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  );
};

// ── Alert ─────────────────────────────────────────────────────────────────────
interface AlertProps { type: 'success' | 'error' | 'warning' | 'info'; message: string; }
export const Alert: React.FC<AlertProps> = ({ type, message }) => {
  const cfg = {
    success: { bg: 'var(--success-bg)', border: 'rgba(76,175,130,0.3)', color: 'var(--success)', icon: '✓' },
    error: { bg: 'var(--error-bg)', border: 'rgba(232,92,92,0.3)', color: 'var(--error)', icon: '✕' },
    warning: { bg: 'var(--warning-bg)', border: 'rgba(232,168,76,0.3)', color: 'var(--warning)', icon: '⚠' },
    info: { bg: 'var(--info-bg)', border: 'rgba(92,154,232,0.3)', color: 'var(--info)', icon: 'ℹ' },
  }[type];
  return (
    <div style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 'var(--radius-md)', padding: '12px 16px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
      <span style={{ color: cfg.color, fontWeight: 700, flexShrink: 0 }}>{cfg.icon}</span>
      <span style={{ fontSize: '0.875rem', color: cfg.color }}>{message}</span>
    </div>
  );
};

// ── Table ─────────────────────────────────────────────────────────────────────
interface Column<T> { key: string; header: string; render?: (row: T) => React.ReactNode; width?: string; }
interface TableProps<T> { columns: Column<T>[]; data: T[]; loading?: boolean; emptyMessage?: string; }
export function Table<T extends Record<string, unknown>>({ columns, data, loading, emptyMessage = 'Sin datos' }: TableProps<T>) {
  return (
    <div style={{ overflow: 'auto', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
        <thead>
          <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
            {columns.map(c => (
              <th key={c.key} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase', width: c.width }}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={columns.length} style={{ padding: '40px', textAlign: 'center' }}><Spinner /></td></tr>
          ) : data.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>{emptyMessage}</td></tr>
          ) : data.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--border)', transition: 'background var(--transition)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-elevated)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              {columns.map(c => (
                <td key={c.key} style={{ padding: '12px 16px', color: 'var(--text-primary)' }}>
                  {c.render ? c.render(row) : String(row[c.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
