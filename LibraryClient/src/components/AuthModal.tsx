import { useEffect, useRef, useState } from 'react';
import { KeyRound, UserPlus, X } from 'lucide-react';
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
  const [username, setUsername] = useState('admin');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const auth =
        mode === 'login'
          ? await api.login(username, password)
          : await api.register({ username, email, password, fullName });

      localStorage.setItem('librarycore_token', auth.token);
      localStorage.setItem('librarycore_user', JSON.stringify(auth));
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
            {mode === 'login' ? 'Sign In to LibraryCore' : 'Create Member Account'}
          </h1>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            JWT-secured workspace access
          </p>
        </div>
        <button type="button" className="btn" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button type="button" className={`btn ${mode === 'login' ? 'btn-primary' : ''}`} onClick={() => setMode('login')}>
          Sign In
        </button>
        <button type="button" className={`btn ${mode === 'register' ? 'btn-primary' : ''}`} onClick={() => { setMode('register'); setUsername(''); setPassword(''); }}>
          Register
        </button>
      </div>

      {error && <p style={{ color: 'var(--status-danger)', fontSize: '0.84rem' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        {mode === 'register' && (
          <>
            <div className="field">
              <label htmlFor="auth-fullname">Full Name</label>
              <input id="auth-fullname" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="auth-email">Email</label>
              <input id="auth-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </>
        )}
        <div className="field">
          <label htmlFor="auth-user">{mode === 'login' ? 'Username or Email' : 'Username'}</label>
          <input id="auth-user" className="input" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
        </div>
        <div className="field">
          <label htmlFor="auth-pass">Password</label>
          <input id="auth-pass" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        {mode === 'login' && (
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Demo Librarian: <code>admin</code> / <code>Admin@123</code> • Reader: <code>sara</code> / <code>Reader@123</code>
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {mode === 'login' ? <KeyRound size={15} /> : <UserPlus size={15} />}
          <span>{loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
        </button>
      </form>
    </dialog>
  );
}
