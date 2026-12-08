import { useEffect, useRef, useState } from 'react';
import { Barcode, BookOpen, BookmarkPlus, LogIn, MapPin, Minus, Plus, Star, Trash2, X } from 'lucide-react';
import { api } from '../services/api';
import type { BookCopyDto, BookDto, BookReviewDto, LoanEligibilityDto, MemberDto, ReadingListDto } from '../types/library';
import { BookInspector3D } from './three/BookInspector3D';

export type RoleView = 'guest' | 'reader' | 'staff';

interface Props {
  book: BookDto | null;
  roleView: RoleView;
  currentMemberId?: number;
  members: MemberDto[];
  readingLists: ReadingListDto[];
  onRequireAuth: () => void;
  onClose: () => void;
  onActionSuccess: (msg: string) => void;
}

const CONDITION_LABELS: Record<number, string> = {
  1: 'New',
  2: 'Good',
  3: 'Fair',
  4: 'Damaged',
  5: 'Retired',
};

export function BookDetailModal({
  book,
  roleView,
  currentMemberId,
  members,
  readingLists,
  onRequireAuth,
  onClose,
  onActionSuccess,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [reviews, setReviews] = useState<BookReviewDto[]>([]);
  const [copies, setCopies] = useState<BookCopyDto[]>([]);
  const [eligibility, setEligibility] = useState<LoanEligibilityDto | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<number>(currentMemberId ?? members[0]?.id ?? 0);
  const [selectedListId, setSelectedListId] = useState<number>(readingLists[0]?.id ?? 0);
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

      if (roleView === 'staff') {
        api.getBookCopies(book.id).then(setCopies).catch(() => setCopies([]));
        if (members.length > 0 && !selectedMemberId) setSelectedMemberId(members[0].id);
      } else {
        setCopies([]);
      }

      if (roleView === 'reader' && currentMemberId) {
        setSelectedMemberId(currentMemberId);
      }
      if (readingLists.length > 0) setSelectedListId(readingLists[0].id);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [book, roleView, currentMemberId, members, readingLists, selectedMemberId]);

  useEffect(() => {
    if (!book || roleView === 'guest') {
      setEligibility(null);
      return;
    }
    if (roleView === 'reader') {
      api.getMyEligibility().then(setEligibility).catch(() => setEligibility(null));
    } else if (selectedMemberId) {
      api.getMemberEligibility(selectedMemberId).then(setEligibility).catch(() => setEligibility(null));
    }
  }, [book, roleView, selectedMemberId]);

  const handleBorrow = async () => {
    if (!book) return;
    setBusy(true);
    try {
      await api.borrowBook({ memberId: selectedMemberId || currentMemberId || 0, bookId: book.id, branchId: book.branchId });
      onActionSuccess(`Checked out "${book.title}".`);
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
      await api.createReservation({ bookId: book.id, memberId: selectedMemberId || currentMemberId || 0, branchId: book.branchId });
      onActionSuccess(`Reservation placed for "${book.title}".`);
      onClose();
    } catch (e) {
      onActionSuccess(e instanceof Error ? e.message : 'Unable to place reservation.');
    } finally {
      setBusy(false);
    }
  };

  const handleAdjustInventory = async (delta: number) => {
    if (!book) return;
    setBusy(true);
    try {
      await api.adjustInventory(book.id, delta);
      onActionSuccess(`Updated copy count (${delta > 0 ? '+1' : '-1'}).`);
      onClose();
    } catch (e) {
      onActionSuccess(e instanceof Error ? e.message : 'Unable to adjust inventory.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddBarcodedCopy = async () => {
    if (!book) return;
    setBusy(true);
    try {
      const created = await api.addBookCopy(book.id, { condition: 1, shelfCode: book.shelfLocation });
      setCopies((prev) => [...prev, created]);
      onActionSuccess(`Added physical copy ${created.barcode}.`);
    } catch (e) {
      onActionSuccess(e instanceof Error ? e.message : 'Failed to add physical copy.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddToList = async () => {
    if (!book || !selectedListId) return;
    setBusy(true);
    try {
      await api.addBookToReadingList(selectedListId, book.id);
      onActionSuccess(`Added "${book.title}" to reading list.`);
    } catch (e) {
      onActionSuccess(e instanceof Error ? e.message : 'Failed to add to reading list.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!book) return;
    setBusy(true);
    try {
      await api.deleteBook(book.id);
      onActionSuccess(`Removed "${book.title}" from catalog.`);
      onClose();
    } catch (e) {
      onActionSuccess(e instanceof Error ? e.message : 'Failed to delete book.');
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
        memberId: selectedMemberId || currentMemberId || 0,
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="dialog-head" style={{ marginBottom: 0 }}>
            <div>
              <span className="badge" style={{ marginBottom: '0.4rem' }}>{book.categoryName}</span>
              <h1 id="book-modal-title" style={{ fontSize: '1.3rem' }}>{book.title}</h1>
              {book.subtitle && <p style={{ margin: '0.2rem 0 0', color: 'var(--text-secondary)', fontSize: '0.86rem' }}>{book.subtitle}</p>}
            </div>
            <button type="button" className="btn" onClick={onClose} aria-label="Close dialog">
              <X size={16} />
            </button>
          </div>

          <BookInspector3D book={book} />

          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.55 }}>
            {book.description || 'No synopsis available for this volume.'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            <span className="badge mono">ISBN {book.isbn}</span>
            <span className="badge"><BookOpen size={13} /> {book.pageCount} pp</span>
            <span className="badge"><MapPin size={13} /> {book.shelfLocation || 'Main'}</span>
            <span className="badge amber"><Star size={13} /> {book.averageRating.toFixed(1)} ({book.reviewCount})</span>
            <span className={`badge ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
              {book.availableCopies} / {book.totalCopies} available
            </span>
          </div>

          {roleView === 'guest' ? (
            <div className="panel" style={{ padding: '0.9rem', background: 'var(--bg-elevated)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Sign in with your reader account to borrow, reserve, or review this volume.
              </span>
              <button type="button" className="btn btn-primary" onClick={() => { onClose(); onRequireAuth(); }}>
                <LogIn size={14} /> Sign In / Sign Up
              </button>
            </div>
          ) : (
            <div className="panel" style={{ padding: '0.9rem', background: 'var(--bg-elevated)', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {roleView === 'staff' && (
                <div className="field">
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
              )}

              {eligibility && (
                <div style={{ fontSize: '0.78rem', color: eligibility.eligible ? 'var(--status-success)' : 'var(--status-danger)' }}>
                  {eligibility.eligible
                    ? `✓ Eligible to borrow (${eligibility.activeLoansCount}/${eligibility.maxBooksAllowed} active loans)`
                    : `✕ Ineligible: ${eligibility.reason}`}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busy || book.availableCopies <= 0 || (eligibility !== null && !eligibility.eligible)}
                  onClick={handleBorrow}
                >
                  Check Out
                </button>
                <button type="button" className="btn" disabled={busy} onClick={handleReserve}>
                  Reserve Hold
                </button>
                {roleView === 'staff' && (
                  <>
                    <button type="button" className="btn" disabled={busy} onClick={() => handleAdjustInventory(1)} title="Add 1 copy">
                      <Plus size={14} /> Copy
                    </button>
                    <button type="button" className="btn" disabled={busy || book.totalCopies <= 1} onClick={() => handleAdjustInventory(-1)} title="Remove 1 copy">
                      <Minus size={14} /> Copy
                    </button>
                    <button type="button" className="btn btn-danger" disabled={busy} onClick={handleDelete} style={{ marginInlineStart: 'auto' }} title="Archive volume">
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>

              {readingLists.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)' }}>
                  <select className="select" value={selectedListId} onChange={(e) => setSelectedListId(Number(e.target.value))}>
                    {readingLists.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                  <button type="button" className="btn" disabled={busy} onClick={handleAddToList} style={{ whiteSpace: 'nowrap' }}>
                    <BookmarkPlus size={14} /> Save to List
                  </button>
                </div>
              )}
            </div>
          )}

          {roleView === 'staff' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
                <h3 style={{ fontSize: '0.92rem' }}>Physical Barcoded Copies ({copies.length})</h3>
                <button type="button" className="btn" style={{ padding: '0.28rem 0.6rem', fontSize: '0.75rem' }} disabled={busy} onClick={handleAddBarcodedCopy}>
                  <Barcode size={13} /> Register Copy
                </button>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {copies.map((c) => (
                  <span key={c.id} className={`badge mono ${c.isAvailable ? 'available' : 'unavailable'}`}>
                    {c.barcode} • {CONDITION_LABELS[c.condition] || 'Good'}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 style={{ fontSize: '0.92rem', marginBottom: '0.55rem' }}>Reader Reviews ({reviews.length})</h3>
            {roleView !== 'guest' && (
              <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.8rem' }}>
                <div className="form-grid">
                  <input className="input" placeholder="Headline" value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)} />
                  <select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
                    {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                  </select>
                </div>
                <textarea className="textarea" rows={2} placeholder="Write a concise review..." value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} />
                <button type="submit" className="btn" disabled={busy} style={{ alignSelf: 'flex-start' }}>Publish Review</button>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {reviews.map((rev) => (
                <div key={rev.id} className="panel" style={{ padding: '0.7rem', background: 'var(--bg-elevated)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem', fontSize: '0.84rem' }}>
                    <strong>{rev.title}</strong>
                    <span className="badge amber">★ {rev.rating}</span>
                  </div>
                  <p style={{ margin: '0 0 0.2rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{rev.comment}</p>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {rev.memberName} {rev.isVerifiedBorrower ? '• Verified Borrower' : ''}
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
