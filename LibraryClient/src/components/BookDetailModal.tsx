import { useEffect, useRef, useState } from 'react';
import { BookOpen, MapPin, Star, X } from 'lucide-react';
import { api } from '../services/api';
import type { BookDto, BookReviewDto, MemberDto } from '../types/library';

interface Props {
  book: BookDto | null;
  members: MemberDto[];
  onClose: () => void;
  onActionSuccess: (msg: string) => void;
}

export function BookDetailModal({ book, members, onClose, onActionSuccess }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reviews, setReviews] = useState<BookReviewDto[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<number>(members[0]?.id ?? 1);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (book) {
      if (!dialog.open) dialog.showModal();
      api.getBookReviews(book.id).then(setReviews).catch(() => setReviews([]));
      if (members.length > 0) setSelectedMemberId(members[0].id);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [book, members]);

  const handleBorrow = async () => {
    if (!book) return;
    setBusy(true);
    try {
      await api.borrowBook({ memberId: selectedMemberId, bookId: book.id, branchId: book.branchId });
      onActionSuccess(`Checked out "${book.title}" successfully.`);
      onClose();
    } catch (e) {
      onActionSuccess(e instanceof Error ? e.message : 'Unable to borrow book.');
    } finally {
      setBusy(false);
    }
  };

  const handleReserve = async () => {
    if (!book) return;
    setBusy(true);
    try {
      await api.createReservation({ bookId: book.id, memberId: selectedMemberId, branchId: book.branchId });
      onActionSuccess(`Reservation placed for "${book.title}".`);
      onClose();
    } catch (e) {
      onActionSuccess(e instanceof Error ? e.message : 'Unable to place reservation.');
    } finally {
      setBusy(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book || !reviewTitle.trim() || !reviewComment.trim()) return;
    setBusy(true);
    try {
      const created = await api.addBookReview(book.id, {
        memberId: selectedMemberId,
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      setReviews((prev) => [created, ...prev]);
      setReviewTitle('');
      setReviewComment('');
      onActionSuccess('Review published.');
    } catch (err) {
      onActionSuccess(err instanceof Error ? err.message : 'Failed to post review.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      closedby="any"
      aria-labelledby="book-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      {book && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="dialog-head">
            <div>
              <span className="badge" style={{ marginBottom: '0.5rem' }}>{book.categoryName}</span>
              <h1 id="book-modal-title" style={{ fontSize: '1.45rem' }}>{book.title}</h1>
              {book.subtitle && <p style={{ margin: '0.25rem 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{book.subtitle}</p>}
            </div>
            <button type="button" className="btn" onClick={onClose} aria-label="Close dialog">
              <X size={16} />
            </button>
          </div>

          <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {book.description || 'No synopsis available for this volume.'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <span className="badge mono">ISBN: {book.isbn}</span>
            <span className="badge"><BookOpen size={13} /> {book.pageCount} pages</span>
            <span className="badge"><MapPin size={13} /> Shelf {book.shelfLocation || 'Main'}</span>
            <span className="badge amber"><Star size={13} /> {book.averageRating.toFixed(1)} ({book.reviewCount})</span>
            <span className={`badge ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
              {book.availableCopies} / {book.totalCopies} available
            </span>
          </div>

          <div className="panel" style={{ padding: '1rem', background: 'var(--bg-elevated)' }}>
            <div className="field" style={{ marginBottom: '0.75rem' }}>
              <label htmlFor="borrow-member-select">Member Account</label>
              <select
                id="borrow-member-select"
                className="select"
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(Number(e.target.value))}
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.memberCode}) — {m.activeLoanCount}/{m.maxBooksAllowed} loans
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" disabled={busy || book.availableCopies <= 0} onClick={handleBorrow}>
                Check Out Volume
              </button>
              <button type="button" className="btn" disabled={busy} onClick={handleReserve}>
                Place Hold / Reserve
              </button>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Reader Reviews ({reviews.length})</h3>
            <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
              <div className="form-grid">
                <input
                  className="input"
                  placeholder="Review headline"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                />
                <select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} Stars</option>
                  ))}
                </select>
              </div>
              <textarea
                className="textarea"
                rows={2}
                placeholder="Share your architectural or literary notes..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              <button type="submit" className="btn" disabled={busy}>Publish Review</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {reviews.map((rev) => (
                <div key={rev.id} className="panel" style={{ padding: '0.85rem', background: 'var(--bg-elevated)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                    <strong>{rev.title}</strong>
                    <span className="badge amber">★ {rev.rating}</span>
                  </div>
                  <p style={{ margin: '0 0 0.35rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{rev.comment}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    — {rev.memberName} {rev.isVerifiedBorrower ? '• Verified Borrower' : ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
