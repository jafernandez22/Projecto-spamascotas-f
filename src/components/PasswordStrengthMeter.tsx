import React, { useEffect, useState } from 'react';
import { authApi } from '../api/endpoints';

interface Props {
  password: string;
}

const colors = ['var(--error)', '#e8784c', 'var(--warning)', '#a0c84c', 'var(--success)'];
const labels = ['Muy débil', 'Débil', 'Regular', 'Fuerte', 'Muy fuerte'];

let debounceTimer: ReturnType<typeof setTimeout>;

const PasswordStrengthMeter: React.FC<Props> = ({ password }) => {
  const [score, setScore] = useState<number>(-1);
  const [label, setLabel] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    if (!password) { setScore(-1); setLabel(''); setSuggestions([]); return; }
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(async () => {
      try {
        const res = await authApi.passwordStrength(password);
        setScore(res.data.score ?? 0);
        setLabel(res.data.label ?? labels[res.data.score ?? 0]);
        setSuggestions(res.data.suggestions ?? []);
      } catch {
        // Fallback client-side strength calc
        let s = 0;
        if (password.length >= 8) s++;
        if (/[A-Z]/.test(password)) s++;
        if (/[0-9]/.test(password)) s++;
        if (/[^A-Za-z0-9]/.test(password)) s++;
        setScore(s);
        setLabel(labels[s] ?? 'Regular');
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(debounceTimer);
  }, [password]);

  if (!password) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
      <div style={{ display: 'flex', gap: '4px' }}>
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} style={{
            flex: 1, height: '4px', borderRadius: '2px',
            background: i <= score ? colors[score] : 'var(--border)',
            transition: 'background 0.3s ease',
          }} />
        ))}
      </div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: colors[score], fontWeight: 600 }}>{label}</span>
        </div>
      )}
      {suggestions.length > 0 && (
        <ul style={{ fontSize: '0.72rem', color: 'var(--text-muted)', paddingLeft: '14px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {suggestions.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      )}
    </div>
  );
};

export default PasswordStrengthMeter;
