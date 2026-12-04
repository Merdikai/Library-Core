import { useEffect, useRef, useState } from 'react';
import { KeyRound, X } from 'lucide-react';
import { api } from '../services/api';
import type { AuthResponseDto } from '../types/library';

interface Props {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (auth: AuthResponseDto) => void;
}

export function AuthModal({ open, onClose, onAuthenticated }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [username, setUsername] = useState('admin');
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
      const auth = await api.login(username, password);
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
          <h1 id="auth-modal-title" style={{ fontSize: '1.35rem' }}>Sign In to LibraryCore</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            JWT-secured access for librarians and members
          </p>
        </div>
        <button type="button" className="btn" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      </div>

      {error && <p style={{ color: 'var(--accent-rose)', fontSize: '0.85rem' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="field">
          <label htmlFor="auth-user">Username or Email</label>
          <input id="auth-user" className="input" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
        </div>
        <div className="field">
          <label htmlFor="auth-pass">Password</label>
          <input id="auth-pass" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>

        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Demo Librarian: <code>admin</code> / <code>Admin@123</code> • Reader: <code>sara</code> / <code>Reader@123</code>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          <KeyRound size={16} />
          <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
        </button>
      </form>
    </dialog>
  );
}
