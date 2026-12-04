import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookMarked,
  BookOpen,
  Building2,
  CreditCard,
  LayoutDashboard,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { AddBookModal } from './components/AddBookModal';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { AuthModal } from './components/AuthModal';
import { BookDetailModal } from './components/BookDetailModal';
import { ThemeToggle } from './components/ThemeToggle';
import { api } from './services/api';
import type {
  AuthResponseDto,
  AuthorDto,
  BookDto,
  BranchDto,
  CategoryDto,
  DashboardAnalyticsDto,
  LoanDto,
  MemberDto,
  ReservationDto,
} from './types/library';

type Tab = 'overview' | 'catalog' | 'circulation' | 'members' | 'branches';

const TIER_LABELS: Record<number, string> = {
  1: 'Standard',
  2: 'Scholar',
  3: 'Researcher',
  4: 'Faculty',
};

const LOAN_STATUS_LABELS: Record<number, string> = {
  1: 'Active',
  2: 'Returned',
  3: 'Overdue',
  4: 'Lost',
  5: 'Renewed',
};

export function App() {
  const [tab, setTab] = useState<Tab>('overview');
  const [analytics, setAnalytics] = useState<DashboardAnalyticsDto | null>(null);
  const [books, setBooks] = useState<BookDto[]>([]);
  const [authors, setAuthors] = useState<AuthorDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [branches, setBranches] = useState<BranchDto[]>([]);
  const [members, setMembers] = useState<MemberDto[]>([]);
  const [loans, setLoans] = useState<LoanDto[]>([]);
  const [reservations, setReservations] = useState<ReservationDto[]>([]);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState('title');
  const [availableOnly, setAvailableOnly] = useState(false);

  const [selectedBook, setSelectedBook] = useState<BookDto | null>(null);
  const [showAddBook, setShowAddBook] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [apiOnline, setApiOnline] = useState(true);
  const [user, setUser] = useState<AuthResponseDto | null>(() => {
    try {
      const raw = localStorage.getItem('librarycore_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3600);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [an, bk, au, ca, br, mb, ln, rs] = await Promise.all([
        api.getAnalytics(),
        api.getBooks({ search, categoryId: selectedCategory || undefined, availableOnly: availableOnly || undefined, sortBy, pageSize: 24 }),
        api.getAuthors(),
        api.getCategories(),
        api.getBranches(),
        api.getMembers(),
        api.getLoans(),
        api.getReservations(),
      ]);
      setAnalytics(an);
      setBooks(bk.items);
      setAuthors(au);
      setCategories(ca);
      setBranches(br);
      setMembers(mb.items);
      setLoans(ln.items);
      setReservations(rs);
      setApiOnline(true);
    } catch {
      setApiOnline(false);
    }
  }, [search, selectedCategory, availableOnly, sortBy]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleReturnLoan = async (loanId: number) => {
    try {
      await api.returnBook(loanId);
      notify('Volume returned to shelf.');
      loadAll();
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Return failed');
    }
  };

  const handleRenewLoan = async (loanId: number) => {
    try {
      await api.renewLoan(loanId);
      notify('Loan extended by 7 days.');
      loadAll();
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Renewal failed');
    }
  };

  const handleFulfillReservation = async (id: number) => {
    try {
      await api.fulfillReservation(id);
      notify('Reservation fulfilled and loan created.');
      loadAll();
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Fulfill failed');
    }
  };

  const handlePayFine = async (member: MemberDto) => {
    if (member.outstandingFines <= 0) return;
    try {
      await api.payFine(member.id, member.outstandingFines);
      notify(`Settled $${member.outstandingFines.toFixed(2)} for ${member.fullName}.`);
      loadAll();
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Payment failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('librarycore_token');
    localStorage.removeItem('librarycore_user');
    setUser(null);
    notify('Signed out.');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <img src="/assets/library-emblem.jpg" alt="LibraryCore emblem" className="brand-emblem" />
          <div>
            <div className="brand-title">LibraryCore</div>
            <div className="brand-sub">Clean Arch OS</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary Navigation">
          <button type="button" className={`nav-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>
            <LayoutDashboard size={18} /> Overview
          </button>
          <button type="button" className={`nav-btn ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
            <BookOpen size={18} /> Catalog
          </button>
          <button type="button" className={`nav-btn ${tab === 'circulation' ? 'active' : ''}`} onClick={() => setTab('circulation')}>
            <BookMarked size={18} /> Circulation Desk
          </button>
          <button type="button" className={`nav-btn ${tab === 'members' ? 'active' : ''}`} onClick={() => setTab('members')}>
            <Users size={18} /> Members & Fines
          </button>
          <button type="button" className={`nav-btn ${tab === 'branches' ? 'active' : ''}`} onClick={() => setTab('branches')}>
            <Building2 size={18} /> Branches & Authors
          </button>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <ThemeToggle />
          {user ? (
            <button type="button" className="btn" onClick={logout}>
              <LogOut size={16} />
              <span>{user.username}</span>
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setShowAuth(true)}>
              <LogIn size={16} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <h1 style={{ fontSize: '1.5rem' }}>
              {tab === 'overview' && 'Executive Atrium'}
              {tab === 'catalog' && 'Knowledge Catalog'}
              {tab === 'circulation' && 'Circulation & Holds'}
              {tab === 'members' && 'Member Registry'}
              {tab === 'branches' && 'Branches & Authors'}
            </h1>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              MediatR ISender • AutoMapper • Clean Architecture .NET 10
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span className="status-pill">
              <span className="pulse-dot" style={{ background: apiOnline ? 'var(--accent-emerald)' : 'var(--accent-rose)' }} />
              {apiOnline ? 'API Connected' : 'API Offline (Start :5000)'}
            </span>
            <button type="button" className="btn" onClick={loadAll}>
              <RefreshCw size={15} /> Sync
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setShowAddBook(true)}>
              <Plus size={16} /> Catalog Volume
            </button>
          </div>
        </header>

        {tab === 'overview' && (
          <>
            <section className="hero-card">
              <div className="hero-content">
                <span className="hero-eyebrow"><Sparkles size={14} /> Architectural Library Intelligence</span>
                <h2 className="hero-title">Precision curation for modern knowledge spaces.</h2>
                <p className="hero-subtitle">
                  Orchestrate multi-branch inventory, real-time circulation, member tiers, and automated late-fee ledgers from one unified command surface.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setTab('catalog')}>Explore Catalog</button>
                  <button type="button" className="btn" onClick={() => setTab('circulation')}>Open Circulation Desk</button>
                </div>
              </div>
              <div className="hero-media">
                <img src="/assets/library-hero.jpg" alt="Futuristic obsidian library atrium" />
              </div>
            </section>

            <section className="kpi-grid" aria-label="Library Key Metrics">
              <div className="kpi-card">
                <div className="kpi-label"><span>Catalog Titles</span><BookOpen size={16} color="var(--accent-cyan)" /></div>
                <div className="kpi-value">{analytics?.totalBooks ?? books.length}</div>
                <div className="kpi-foot">{analytics?.availableCopies ?? 0} of {analytics?.totalCopies ?? 0} copies on shelf</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label"><span>Active Circulation</span><Activity size={16} color="var(--accent-amber)" /></div>
                <div className="kpi-value">{analytics?.activeLoans ?? 0}</div>
                <div className="kpi-foot">{analytics?.overdueLoans ?? 0} overdue • {analytics?.pendingReservations ?? 0} holds</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label"><span>Active Members</span><Users size={16} color="var(--accent-emerald)" /></div>
                <div className="kpi-value">{analytics?.activeMembers ?? members.length}</div>
                <div className="kpi-foot">Across {branches.length} library branches</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label"><span>Outstanding Fines</span><CreditCard size={16} color="var(--accent-rose)" /></div>
                <div className="kpi-value">${(analytics?.totalOutstandingFines ?? 0).toFixed(2)}</div>
                <div className="kpi-foot">${(analytics?.totalFinesCollected ?? 0).toFixed(2)} collected to date</div>
              </div>
            </section>

            {analytics && (
              <AnalyticsCharts monthly={analytics.monthlyCirculation} categories={analytics.categoryBreakdown} />
            )}

            <section className="panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'center' }}>
              <img
                src="/assets/featured-collection.jpg"
                alt="Curated minimalist hardcover collection"
                style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <span className="badge amber" style={{ alignSelf: 'flex-start' }}>Curator's Spotlight</span>
                <h3 style={{ fontSize: '1.35rem' }}>Featured Volumes & Classics</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  From foundational systems engineering to Ethiopian literary landmarks like <em>Fikir Eske Mekabir</em> and <em>Oromay</em>.
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {(analytics?.topRatedBooks ?? books.slice(0, 3)).slice(0, 3).map((b) => (
                    <button key={b.id} type="button" className="btn" onClick={() => setSelectedBook(b)}>
                      {b.title}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {tab === 'catalog' && (
          <>
            <section className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: '1 1 260px' }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  className="input"
                  style={{ paddingLeft: '2.25rem' }}
                  placeholder="Search title, ISBN, author, or publisher..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select className="select" style={{ width: 210 }} value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select className="select" style={{ width: 170 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="title">Sort: Title A–Z</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="newest">Sort: Newest</option>
                <option value="available">Sort: Availability</option>
              </select>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.86rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
                Available Only
              </label>
            </section>

            <section className="book-grid">
              {books.map((book) => (
                <article key={book.id} className="book-card" onClick={() => setSelectedBook(book)}>
                  <div className="book-badge-row">
                    <span className="badge" style={{ borderColor: book.categoryColor || undefined }}>{book.categoryName}</span>
                    <span className={`badge ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
                      {book.availableCopies}/{book.totalCopies} avail
                    </span>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.08rem', marginBottom: '0.2rem' }}>{book.title}</h3>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{book.authorName}</div>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, flex: 1 }}>
                    {(book.description || '').slice(0, 110)}{(book.description || '').length > 110 ? '…' : ''}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    <span className="mono">{book.isbn}</span>
                    <span>★ {book.averageRating.toFixed(1)} • {book.shelfLocation || 'Main'}</span>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}

        {tab === 'circulation' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <section className="panel">
              <div className="panel-header">
                <h2 id="loans-table-caption" style={{ fontSize: '1.15rem' }}>Active & Recent Loans</h2>
                <span className="badge">{loans.length} records</span>
              </div>
              <div tabIndex={0} role="region" aria-labelledby="loans-table-caption" className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Member</th>
                      <th>Borrowed</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Late Fee</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loans.map((loan) => (
                      <tr key={loan.id}>
                        <th>{loan.bookTitle}</th>
                        <td>{loan.memberName} <span className="mono" style={{ color: 'var(--text-muted)' }}>({loan.memberCode})</span></td>
                        <td className="mono">{new Date(loan.borrowedAt).toLocaleDateString()}</td>
                        <td className="mono">{new Date(loan.dueAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${loan.isOverdue ? 'unavailable' : loan.returnedAt ? '' : 'available'}`}>
                            {loan.isOverdue ? 'Overdue' : LOAN_STATUS_LABELS[loan.status] || 'Active'}
                          </span>
                        </td>
                        <td className="mono">${loan.lateFee.toFixed(2)}</td>
                        <td style={{ display: 'flex', gap: '0.45rem' }}>
                          {!loan.returnedAt && (
                            <>
                              <button type="button" className="btn btn-primary" onClick={() => handleReturnLoan(loan.id)}>Return</button>
                              <button type="button" className="btn" onClick={() => handleRenewLoan(loan.id)}>Renew</button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2 id="res-table-caption" style={{ fontSize: '1.15rem' }}>Reservation Queue</h2>
                <span className="badge amber">{reservations.length} holds</span>
              </div>
              <div tabIndex={0} role="region" aria-labelledby="res-table-caption" className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Volume</th>
                      <th>Member</th>
                      <th>Queue #</th>
                      <th>Expires</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <tr key={r.id}>
                        <th>{r.bookTitle}</th>
                        <td>{r.memberName}</td>
                        <td className="mono">#{r.queuePosition}</td>
                        <td className="mono">{new Date(r.expiresAt).toLocaleDateString()}</td>
                        <td>
                          {r.status <= 2 && (
                            <button type="button" className="btn btn-primary" onClick={() => handleFulfillReservation(r.id)}>
                              Fulfill & Checkout
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {tab === 'members' && (
          <section className="panel">
            <div className="panel-header">
              <h2 id="members-table-caption" style={{ fontSize: '1.15rem' }}>Registered Members</h2>
              <span className="badge">{members.length} members</span>
            </div>
            <div tabIndex={0} role="region" aria-labelledby="members-table-caption" className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Code</th>
                    <th>Tier</th>
                    <th>Loan Quota</th>
                    <th>Outstanding Fines</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id}>
                      <th>{m.fullName}</th>
                      <td className="mono">{m.memberCode}</td>
                      <td><span className="badge">{TIER_LABELS[m.tier] || 'Standard'}</span></td>
                      <td className="mono">{m.activeLoanCount} / {m.maxBooksAllowed}</td>
                      <td className="mono" style={{ color: m.outstandingFines > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)' }}>
                        ${m.outstandingFines.toFixed(2)}
                      </td>
                      <td>
                        {m.outstandingFines > 0 && (
                          <button type="button" className="btn btn-primary" onClick={() => handlePayFine(m)}>
                            Settle Fine
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 'branches' && (
          <div className="grid-2">
            <section className="panel">
              <div className="panel-header">
                <h2 style={{ fontSize: '1.15rem' }}>Library Branches</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {branches.map((br) => (
                  <div key={br.id} className="panel" style={{ background: 'var(--bg-elevated)', padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <strong>{br.name}</strong>
                      <span className="badge mono">{br.code}</span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {br.address}, {br.city} • {br.openingHours}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                      {br.seatingCapacity} seats • {br.bookCount} cataloged titles
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2 style={{ fontSize: '1.15rem' }}>Featured Authors</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {authors.map((a) => (
                  <div key={a.id} className="panel" style={{ background: 'var(--bg-elevated)', padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <strong>{a.fullName}</strong>
                      <span className="badge">{a.nationality || 'Author'}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{a.bio}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      <BookDetailModal
        book={selectedBook}
        members={members}
        onClose={() => setSelectedBook(null)}
        onActionSuccess={(msg) => {
          notify(msg);
          loadAll();
        }}
      />

      <AddBookModal
        open={showAddBook}
        authors={authors}
        categories={categories}
        branches={branches}
        onClose={() => setShowAddBook(false)}
        onCreated={() => {
          notify('New volume added to catalog.');
          loadAll();
        }}
      />

      <AuthModal
        open={showAuth}
        onClose={() => setShowAuth(false)}
        onAuthenticated={(auth) => {
          setUser(auth);
          notify(`Welcome back, ${auth.fullName}!`);
        }}
      />

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

export default App;
