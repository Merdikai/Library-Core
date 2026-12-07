import { useEffect, useRef } from 'react';
import { Printer, X } from 'lucide-react';
import type { MemberDto } from '../types/library';

interface Props {
  member: MemberDto | null;
  onClose: () => void;
}

const TIERS: Record<number, string> = {
  1: 'STANDARD',
  2: 'SCHOLAR',
  3: 'RESEARCHER',
  4: 'FACULTY',
};

export function MemberCardModal({ member, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (member && !dialog.open) dialog.showModal();
    if (!member && dialog.open) dialog.close();
  }, [member]);

  const bars = (member?.memberCode ?? 'LIB-2026').split('').map((ch, idx) => ({
    x: idx * 14,
    w: (ch.charCodeAt(0) % 3) * 2 + 2,
  }));

  return (
    <dialog ref={dialogRef} className="app-dialog" closedby="any" aria-labelledby="card-modal-title" onClose={onClose}>
      {member && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="dialog-head">
            <div>
              <h1 id="card-modal-title" style={{ fontSize: '1.25rem' }}>Digital Library Card</h1>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Official member credential</span>
            </div>
            <button type="button" className="btn" onClick={onClose} aria-label="Close">
              <X size={16} />
            </button>
          </div>

          <div
            style={{
              padding: '1.35rem',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border-strong)',
              background: 'linear-gradient(135deg, #111318 0%, #1c2230 100%)',
              color: '#f8fafc',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, letterSpacing: '0.06em', fontSize: '0.82rem' }}>LIBRARYCORE</span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>
                {TIERS[member.tier] || 'STANDARD'}
              </span>
            </div>

            <div>
              <div style={{ fontSize: '1.3rem', fontWeight: 600 }}>{member.fullName}</div>
              <div className="mono" style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{member.email}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.12)' }}>
              <div>
                <div style={{ fontSize: '0.68rem', color: '#94a3b8', textTransform: 'uppercase' }}>Member ID</div>
                <div className="mono" style={{ fontSize: '0.95rem', fontWeight: 600 }}>{member.memberCode}</div>
              </div>
              <svg width="160" height="36" viewBox="0 0 180 36" aria-label="Member barcode">
                {bars.map((b, i) => (
                  <rect key={i} x={b.x} y={2} width={b.w} height={32} fill="#f8fafc" />
                ))}
              </svg>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn" onClick={onClose}>Close</button>
            <button type="button" className="btn btn-primary" onClick={() => window.print()}>
              <Printer size={15} /> Print Card
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
