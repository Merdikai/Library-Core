import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../services/api';
import type { AuthorDto, BranchDto, CategoryDto } from '../types/library';

interface Props {
  open: boolean;
  authors: AuthorDto[];
  categories: CategoryDto[];
  branches: BranchDto[];
  onClose: () => void;
  onCreated: () => void;
}

export function AddBookModal({ open, authors, categories, branches, onClose, onCreated }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isbn, setIsbn] = useState('978-0-13-235088-4');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [publisher, setPublisher] = useState('');
  const [year, setYear] = useState(2025);
  const [pages, setPages] = useState(320);
  const [totalCopies, setTotalCopies] = useState(4);
  const [shelf, setShelf] = useState('A3-10');
  const [authorId, setAuthorId] = useState(authors[0]?.id ?? 1);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? 1);
  const [branchId, setBranchId] = useState(branches[0]?.id ?? 1);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.createBook({
        isbn,
        title,
        subtitle: subtitle || null,
        description: `${title} — cataloged in LibraryCore.`,
        publisher: publisher || 'Independent Press',
        publicationYear: year,
        pageCount: pages,
        language: 'English',
        shelfLocation: shelf,
        format: 1,
        isFeatured: true,
        authorId,
        categoryId,
        branchId,
        totalCopies,
      });
      setTitle('');
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create book');
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      closedby="any"
      aria-labelledby="add-book-title"
      onClose={onClose}
    >
      <div className="dialog-head">
        <h1 id="add-book-title" style={{ fontSize: '1.35rem' }}>Catalog New Volume</h1>
        <button type="button" className="btn" onClick={onClose} aria-label="Close">
          <X size={16} />
        </button>
      </div>

      {error && <p style={{ color: 'var(--accent-rose)', fontSize: '0.85rem' }}>{error}</p>}

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="book-isbn">ISBN-13</label>
            <input id="book-isbn" className="input" value={isbn} onChange={(e) => setIsbn(e.target.value)} required autoFocus />
          </div>
          <div className="field">
            <label htmlFor="book-title">Title</label>
            <input id="book-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="book-subtitle">Subtitle</label>
            <input id="book-subtitle" className="input" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="book-publisher">Publisher</label>
            <input id="book-publisher" className="input" value={publisher} onChange={(e) => setPublisher(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="book-author">Author</label>
            <select id="book-author" className="select" value={authorId} onChange={(e) => setAuthorId(Number(e.target.value))}>
              {authors.map((a) => <option key={a.id} value={a.id}>{a.fullName}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="book-category">Category</label>
            <select id="book-category" className="select" value={categoryId} onChange={(e) => setCategoryId(Number(e.target.value))}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="book-branch">Branch</label>
            <select id="book-branch" className="select" value={branchId} onChange={(e) => setBranchId(Number(e.target.value))}>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="book-copies">Total Copies</label>
            <input id="book-copies" type="number" min={1} className="input" value={totalCopies} onChange={(e) => setTotalCopies(Number(e.target.value))} />
          </div>
          <div className="field">
            <label htmlFor="book-year">Publication Year</label>
            <input id="book-year" type="number" className="input" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </div>
          <div className="field">
            <label htmlFor="book-pages">Pages</label>
            <input id="book-pages" type="number" className="input" value={pages} onChange={(e) => setPages(Number(e.target.value))} />
          </div>
          <div className="field">
            <label htmlFor="book-shelf">Shelf Code</label>
            <input id="book-shelf" className="input" value={shelf} onChange={(e) => setShelf(e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Add to Catalog</button>
        </div>
      </form>
    </dialog>
  );
}
