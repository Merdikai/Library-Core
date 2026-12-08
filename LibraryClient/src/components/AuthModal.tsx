import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, UserPlus, X } from 'lucide-react';
import { api } from '../services/api';
import type { AuthResponseDto } from '../types/library';

interface Props {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (auth: AuthResponseDto) => void;
}

export function AuthModal({ open, onClose, onAuthenticated }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    digit: /[0-9]/.test(password),
    special: /[^a-zA-Z0-9]/.test(password),
  };
  const passwordStrong = Object.values(checks).every(Boolean);

  const fillDemo = (userValue: string, passValue: string) => {
    setUsername(userValue);
    setPassword(passValue);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'register' && !passwordStrong) {
      setError('Please meet all password security requirements.');
      return;
    }

    setLoading(true);
    try {
      const auth =
        mode === 'login'
          ? await api.login(username, password)
          : await api.register({ username, email, password, fullName });

      localStorage.setItem('librarycore_token', auth.token);
      localStorage.setItem('librarycore_user', JSON.stringify(auth));
      setUsername('');
      setPassword('');
      setEmail('');
      setFullName('');
      onAuthenticated(auth);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <dialog ref={dialogRef} className="app-dialog" closedby="any" aria-labelledby="auth-modal-title" onClose={onClose}>
      <div className="dialog-head">
        <div>
          <h1 id="auth-modal-title" style={{ fontSize: '1.25rem' }}>
            {mode === 'login' ? 'Sign In to LibraryCore' : 'Create Reader Account'}
          </h1>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Role-based JWT authentication • Protected against brute-force attempts
          </p>
        </div>
        <button type="button" className="btn" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          type="button"
          className={`btn ${mode === 'login' ? 'btn-primary' : ''}`}
          onClick={() => { setMode('login'); setError(''); }}
        >
          Sign In
        </button>
        <button
          type="button"
          className={`btn ${mode === 'register' ? 'btn-primary' : ''}`}
          onClick={() => { setMode('register'); setError(''); }}
        >
          Sign Up
        </button>
      </div>

      {error && (
        <p style={{ color: 'var(--status-danger)', fontSize: '0.84rem', marginTop: 0 }} role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        {mode === 'register' && (
          <>
            <div className="field">
              <label htmlFor="auth-fullname">Full Name</label>
              <input id="auth-fullname" className="input" placeholder="e.g. Abebe Kebede" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="auth-email">Email Address</label>
              <input id="auth-email" type="email" className="input" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </>
        )}
        <div className="field">
          <label htmlFor="auth-user">{mode === 'login' ? 'Username or Email' : 'Username (letters, numbers, _)'}</label>
          <input
            id="auth-user"
            className="input"
            autoComplete="username"
            placeholder={mode === 'login' ? 'Enter your username or email' : 'Choose a username'}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="auth-pass">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="auth-pass"
              type={showPassword ? 'text' : 'password'}
              className="input"
              style={{ paddingRight: '2.6rem' }}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
              }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {mode === 'login' && (
          <div className="panel" style={{ padding: '0.85rem', background: 'var(--bg-elevated)', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <span className="eyebrow" style={{ fontSize: '0.66rem' }}>Demo Accounts (Click to Fill)</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'space-between', borderRadius: 'var(--radius-sm)', padding: '0.5rem 0.75rem' }}
                onClick={() => fillDemo('admin', 'Admin@123')}
              >
                <span style={{ fontWeight: 600 }}>Admin</span>
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>admin / Admin@123</span>
              </button>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'space-between', borderRadius: 'var(--radius-sm)', padding: '0.5rem 0.75rem' }}
                onClick={() => fillDemo('sara', 'Reader@123')}
              >
                <span style={{ fontWeight: 600 }}>Reader (Sara)</span>
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>sara / Reader@123</span>
              </button>
            </div>
          </div>
        )}

        {mode === 'register' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', fontSize: '0.72rem' }}>
            <span className={`badge ${checks.length ? 'available' : ''}`}>8+ chars</span>
            <span className={`badge ${checks.upper ? 'available' : ''}`}>A-Z</span>
            <span className={`badge ${checks.lower ? 'available' : ''}`}>a-z</span>
            <span className={`badge ${checks.digit ? 'available' : ''}`}>0-9</span>
            <span className={`badge ${checks.special ? 'available' : ''}`}>!@#$</span>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          <ShieldCheck size={14} />
          <span>PBKDF2-SHA256 hashed • 5-attempt lockout protection</span>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {mode === 'login' ? <KeyRound size={15} /> : <UserPlus size={15} />}
          <span>{loading ? 'Verifying...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
        </button>
      </form>
    </dialog>
  );
}
