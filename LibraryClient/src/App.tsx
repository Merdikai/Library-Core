import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  BookMarked,
  BookOpen,
  Building2,
  Box,
  CreditCard,
  Download,
  IdCard,
  LayoutDashboard,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { resolveBookCoverUrl } from './three/coverResolver';
import { AddBookModal } from './components/AddBookModal';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { AuthModal } from './components/AuthModal';
import { BookDetailModal } from './components/BookDetailModal';
import { MemberCardModal } from './components/MemberCardModal';
import { ThemeToggle } from './components/ThemeToggle';
import { LibraryAtrium3D } from './components/three/LibraryAtrium3D';
import { ShelfNavigator3D } from './components/three/ShelfNavigator3D';
import { api } from './services/api';
import type {
  AuditLogDto,
  AuthResponseDto,
  AuthorDto,
  BookDto,
  BranchDto,
  CategoryDto,
  DashboardAnalyticsDto,
  LoanDto,
  MemberDto,
  NotificationDto,
  ReadingListDto,
  ReservationDto,
} from './types/library';

type Tab = 'overview' | 'catalog' | 'floor3d' | 'circulation' | 'lists' | 'members' | 'branches';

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
  const [readingLists, setReadingLists] = useState<ReadingListDto[]>([]);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [sortBy, setSortBy] = useState('title');
  const [availableOnly, setAvailableOnly] = useState(false);

  const [selectedBook, setSelectedBook] = useState<BookDto | null>(null);
  const [cardMember, setCardMember] = useState<MemberDto | null>(null);
  const [showAddBook, setShowAddBook] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [apiOnline, setApiOnline] = useState(true);

  // Quick Circulation state
  const [checkoutMemberId, setCheckoutMemberId] = useState<number>(1);
  const [checkoutBookId, setCheckoutBookId] = useState<number>(1);

  // Quick Creation states
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberTier, setNewMemberTier] = useState(1);

  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');
  const [newListMemberId, setNewListMemberId] = useState<number>(1);

  const [newAuthorFirst, setNewAuthorFirst] = useState('');
  const [newAuthorLast, setNewAuthorLast] = useState('');
  const [newAuthorNat, setNewAuthorNat] = useState('');

  const [newCatName, setNewCatName] = useState('');
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCode, setNewBranchCode] = useState('');
  const [newBranchAddress, setNewBranchAddress] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileDrawerRef = useRef<HTMLDialogElement>(null);

  const openMobileDrawer = () => mobileDrawerRef.current?.showModal();
  const closeMobileDrawer = () => mobileDrawerRef.current?.close();
  const navigateTo = (nextTab: Tab) => {
    setTab(nextTab);
    closeMobileDrawer();
  };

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
      const [an, bk, au, ca, br, mb, ln, rs, rl, al] = await Promise.all([
        api.getAnalytics(),
        api.getBooks({ search, categoryId: selectedCategory || undefined, availableOnly: availableOnly || undefined, sortBy, pageSize: 36 }),
        api.getAuthors(),
        api.getCategories(),
        api.getBranches(),
        api.getMembers(),
        api.getLoans(),
        api.getReservations(),
        api.getReadingLists(),
        api.getAuditLogs(12),
      ]);
      setAnalytics(an);
      setBooks(bk.items);
      setAuthors(au);
      setCategories(ca);
      setBranches(br);
      setMembers(mb.items);
      setLoans(ln.items);
      setReservations(rs);
      setReadingLists(rl);
      setAuditLogs(al);
      setApiOnline(true);

      if (mb.items.length > 0) {
        const activeMemberId = user?.memberId ?? mb.items[0].id;
        api.getNotifications(activeMemberId).then(setNotifications).catch(() => setNotifications([]));
      }
    } catch {
      setApiOnline(false);
    }
  }, [search, selectedCategory, availableOnly, sortBy, user]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTab('catalog');
        setTimeout(() => searchInputRef.current?.focus(), 50);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleQuickCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.borrowBook({ memberId: checkoutMemberId, bookId: checkoutBookId });
      notify('Volume checked out.');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Checkout failed');
    }
  };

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

  const handleScanOverdue = async () => {
    try {
      const res = await api.processOverdueLoans();
      notify(`Scanned ${res.scannedCount} overdue loans (${res.newlyFlaggedCount} newly flagged, $${res.totalAccruedFees.toFixed(2)} accrued).`);
      loadAll();
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Overdue scan failed');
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

  const handleCancelReservation = async (id: number) => {
    try {
      await api.cancelReservation(id);
      notify('Reservation cancelled.');
      loadAll();
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Cancel failed');
    }
  };

  const handleCreateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim() || !newMemberEmail.trim()) return;
    try {
      await api.createMember({
        fullName: newMemberName,
        email: newMemberEmail,
        tier: newMemberTier,
        preferredBranchId: branches[0]?.id,
      });
      setNewMemberName('');
      setNewMemberEmail('');
      notify('Member registered.');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to register member');
    }
  };

  const handleToggleMember = async (m: MemberDto) => {
    try {
      await api.toggleMemberStatus(m.id, !m.isActive);
      notify(`${m.fullName} is now ${!m.isActive ? 'Active' : 'Suspended'}.`);
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Status update failed');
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

  const handleCreateReadingList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    try {
      await api.createReadingList({ memberId: newListMemberId, name: newListName, description: newListDesc });
      setNewListName('');
      setNewListDesc('');
      notify('Reading list created.');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create list');
    }
  };

  const handleCreateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthorFirst.trim() || !newAuthorLast.trim()) return;
    try {
      await api.createAuthor({ firstName: newAuthorFirst, lastName: newAuthorLast, nationality: newAuthorNat || undefined });
      setNewAuthorFirst('');
      setNewAuthorLast('');
      setNewAuthorNat('');
      notify('Author added.');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add author');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await api.createCategory({ name: newCatName });
      setNewCatName('');
      notify('Category added.');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add category');
    }
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim() || !newBranchCode.trim()) return;
    try {
      await api.createBranch({
        name: newBranchName,
        code: newBranchCode,
        address: newBranchAddress || 'Addis Ababa',
        city: 'Addis Ababa',
        phone: '+251-11-000-0000',
        email: `${newBranchCode.toLowerCase()}@librarycore.io`,
        openingHours: '08:00 - 20:00',
        seatingCapacity: 120,
        isMainBranch: false,
      });
      setNewBranchName('');
      setNewBranchCode('');
      setNewBranchAddress('');
      notify('Branch created.');
      loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create branch');
    }
  };

  const handleMarkAllRead = async () => {
    const memberId = user?.memberId ?? members[0]?.id;
    if (!memberId) return;
    await api.markAllNotificationsRead(memberId);
    setNotifications([]);
    setShowNotifications(false);
    notify('Notifications cleared.');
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
            <LayoutDashboard size={16} /> Overview
          </button>
          <button type="button" className={`nav-btn ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
            <BookOpen size={16} /> Catalog
          </button>
          <button type="button" className={`nav-btn ${tab === 'floor3d' ? 'active' : ''}`} onClick={() => setTab('floor3d')}>
            <Box size={16} /> 3D Floor & Shelves
          </button>
          <button type="button" className={`nav-btn ${tab === 'circulation' ? 'active' : ''}`} onClick={() => setTab('circulation')}>
            <BookMarked size={16} /> Circulation Desk
          </button>
          <button type="button" className={`nav-btn ${tab === 'lists' ? 'active' : ''}`} onClick={() => setTab('lists')}>
            <ListChecks size={16} /> Reading Lists
          </button>
          <button type="button" className={`nav-btn ${tab === 'members' ? 'active' : ''}`} onClick={() => setTab('members')}>
            <Users size={16} /> Members & Fines
          </button>
          <button type="button" className={`nav-btn ${tab === 'branches' ? 'active' : ''}`} onClick={() => setTab('branches')}>
            <Building2 size={16} /> Branches & Authors
          </button>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <ThemeToggle />
          {user ? (
            <button type="button" className="btn" onClick={logout}>
              <LogOut size={15} />
              <span>{user.username}</span>
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => setShowAuth(true)}>
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button type="button" className="btn mobile-menu-btn" onClick={openMobileDrawer} aria-label="Open navigation menu">
              <Menu size={18} />
            </button>
            <div>
              <h1 style={{ fontSize: 'clamp(1.1rem, 0.9rem + 1vw, 1.38rem)' }}>
                {tab === 'overview' && 'Executive Overview'}
                {tab === 'catalog' && 'Knowledge Catalog'}
                {tab === 'floor3d' && '3D Floor & Shelf Explorer'}
                {tab === 'circulation' && 'Circulation & Holds'}
                {tab === 'lists' && 'Curated Reading Lists'}
                {tab === 'members' && 'Member Registry'}
                {tab === 'branches' && 'Branches, Authors & Categories'}
              </h1>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Press <kbd className="mono">Ctrl+K</kbd> to search catalog • EF Core Migrations Active
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', position: 'relative' }}>
            <span className="status-pill">
              <span className="pulse-dot" style={{ background: apiOnline ? 'var(--status-success)' : 'var(--status-danger)' }} />
              {apiOnline ? 'API Connected' : 'API Offline'}
            </span>
            <button type="button" className="btn" onClick={() => setShowNotifications((s) => !s)} aria-label="Notifications">
              <Bell size={15} />
              <span className="mono">{notifications.length}</span>
            </button>
            <button type="button" className="btn" onClick={loadAll}>
              <RefreshCw size={14} /> Sync
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setShowAddBook(true)}>
              <Plus size={15} /> Catalog Volume
            </button>

            {showNotifications && (
              <div className="panel" style={{ position: 'absolute', top: '115%', right: 0, width: 320, zIndex: 30, boxShadow: 'var(--shadow-md)' }}>
                <div className="panel-header" style={{ marginBottom: '0.65rem' }}>
                  <strong style={{ fontSize: '0.88rem' }}>Notifications ({notifications.length})</strong>
                  {notifications.length > 0 && (
                    <button type="button" className="btn" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={handleMarkAllRead}>
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>No unread notifications.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {notifications.map((n) => (
                      <div key={n.id} style={{ padding: '0.55rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', fontSize: '0.8rem' }}>
                        <div style={{ fontWeight: 600 }}>{n.title}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>{n.message}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {tab === 'overview' && (
          <>
            <section className="hero-card">
              <div className="hero-content">
                <span className="hero-eyebrow">LibraryCore Architecture</span>
                <h2 className="hero-title">Precision curation for modern knowledge spaces.</h2>
                <p className="hero-subtitle">
                  Unified multi-branch inventory, real-time circulation, member tier governance, and automated late-fee ledgers backed by MediatR, AutoMapper, and EF Core.
                </p>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setTab('catalog')}>Explore Catalog</button>
                  <button type="button" className="btn" onClick={() => setTab('floor3d')}>3D Floor Explorer</button>
                  <button type="button" className="btn" onClick={() => setTab('circulation')}>Circulation Desk</button>
                </div>
              </div>
              <div className="hero-media">
                <LibraryAtrium3D />
              </div>
            </section>

            <section className="kpi-grid" aria-label="Library Key Metrics">
              <div className="kpi-card">
                <div className="kpi-label"><span>Catalog Titles</span><BookOpen size={15} color="var(--text-muted)" /></div>
                <div className="kpi-value">{analytics?.totalBooks ?? books.length}</div>
                <div className="kpi-foot">{analytics?.availableCopies ?? 0} of {analytics?.totalCopies ?? 0} copies available</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label"><span>Active Circulation</span><Activity size={15} color="var(--text-muted)" /></div>
                <div className="kpi-value">{analytics?.activeLoans ?? 0}</div>
                <div className="kpi-foot">{analytics?.overdueLoans ?? 0} overdue • {analytics?.pendingReservations ?? 0} holds</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label"><span>Active Members</span><Users size={15} color="var(--text-muted)" /></div>
                <div className="kpi-value">{analytics?.activeMembers ?? members.length}</div>
                <div className="kpi-foot">Across {branches.length} branches</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label"><span>Outstanding Fines</span><CreditCard size={15} color="var(--text-muted)" /></div>
                <div className="kpi-value">${(analytics?.totalOutstandingFines ?? 0).toFixed(2)}</div>
                <div className="kpi-foot">${(analytics?.totalFinesCollected ?? 0).toFixed(2)} collected</div>
              </div>
            </section>

            {analytics && (
              <AnalyticsCharts monthly={analytics.monthlyCirculation} categories={analytics.categoryBreakdown} />
            )}

            <div className="grid-2">
              <section className="panel" style={{ display: 'flex', gap: '1.15rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <img
                  src="/assets/featured-collection.jpg"
                  alt="Curated minimalist hardcover collection"
                  style={{ width: 170, height: 170, objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                />
                <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <span className="badge amber" style={{ alignSelf: 'flex-start' }}>Curator's Spotlight</span>
                  <h3 style={{ fontSize: '1.1rem' }}>Featured Volumes</h3>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    Engineering architecture and Ethiopian literary classics ready for immediate checkout.
                  </p>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {(analytics?.topRatedBooks ?? books.slice(0, 3)).slice(0, 3).map((b) => (
                      <button key={b.id} type="button" className="btn" onClick={() => setSelectedBook(b)}>
                        {b.title}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="panel">
                <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '0.98rem' }}>Recent System Activity</h3>
                  <span className="badge mono">{auditLogs.length} events</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 185, overflowY: 'auto' }}>
                  {auditLogs.map((log) => (
                    <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', fontSize: '0.8rem', paddingBottom: '0.45rem', borderBottom: '1px solid var(--border-subtle)' }}>
                      <div>
                        <span className="mono badge" style={{ marginInlineEnd: '0.45rem' }}>{log.action}</span>
                        <span>{log.details}</span>
                      </div>
                      <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.72rem', whiteSpace: 'nowrap' }}>
                        {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </>
        )}

        {tab === 'catalog' && (
          <>
            <section className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', flex: '1 1 250px' }}>
                <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  ref={searchInputRef}
                  className="input"
                  style={{ paddingLeft: '2.1rem' }}
                  placeholder="Search title, ISBN, author, or publisher..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select className="select" style={{ width: 200 }} value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select className="select" style={{ width: 165 }} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="title">Sort: Title A–Z</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="newest">Sort: Newest</option>
                <option value="available">Sort: Availability</option>
              </select>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
                Available Only
              </label>
              <a href={api.exportCatalogCsvUrl()} download className="btn" style={{ textDecoration: 'none' }}>
                <Download size={14} /> Export CSV
              </a>
            </section>

            <section className="book-grid">
              {books.map((book) => (
                <article key={book.id} className="book-card" onClick={() => setSelectedBook(book)}>
                  <div className="book-badge-row">
                    <span className="badge">{book.categoryName}</span>
                    <span className={`badge ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
                      {book.availableCopies}/{book.totalCopies} avail
                    </span>
                  </div>
                  <div className="book-card-top">
                    <img
                      src={resolveBookCoverUrl(book)}
                      alt={`${book.title} cover`}
                      className="book-thumb"
                      loading="lazy"
                    />
                    <div>
                      <h3 style={{ fontSize: '0.98rem', marginBottom: '0.2rem' }}>{book.title}</h3>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>{book.authorName}</div>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                        {(book.description || '').slice(0, 88)}{(book.description || '').length > 88 ? '…' : ''}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.45rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    <span className="mono">{book.isbn}</span>
                    <span className="tabular">★ {book.averageRating.toFixed(1)} • {book.shelfLocation || 'Main'}</span>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}

        {tab === 'floor3d' && (
          <ShelfNavigator3D books={books} onSelectBook={setSelectedBook} />
        )}

        {tab === 'circulation' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <section className="panel">
              <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.02rem' }}>Quick Checkout</h2>
                <button type="button" className="btn" onClick={handleScanOverdue}>
                  <AlertTriangle size={14} /> Scan &amp; Flag Overdue
                </button>
              </div>
              <form onSubmit={handleQuickCheckout} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
                <div className="field" style={{ flex: '1 1 220px' }}>
                  <label htmlFor="qc-member">Member</label>
                  <select id="qc-member" className="select" value={checkoutMemberId} onChange={(e) => setCheckoutMemberId(Number(e.target.value))}>
                    {members.map((m) => <option key={m.id} value={m.id}>{m.fullName} ({m.memberCode})</option>)}
                  </select>
                </div>
                <div className="field" style={{ flex: '1 1 260px' }}>
                  <label htmlFor="qc-book">Book</label>
                  <select id="qc-book" className="select" value={checkoutBookId} onChange={(e) => setCheckoutBookId(Number(e.target.value))}>
                    {books.map((b) => <option key={b.id} value={b.id}>{b.title} ({b.availableCopies} avail)</option>)}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">Check Out Volume</button>
              </form>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2 id="loans-table-caption" style={{ fontSize: '1.05rem' }}>Active & Recent Loans</h2>
                <span className="badge mono">{loans.length} records</span>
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
                        <td style={{ display: 'flex', gap: '0.4rem' }}>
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
                <h2 id="res-table-caption" style={{ fontSize: '1.05rem' }}>Reservation Queue</h2>
                <span className="badge amber mono">{reservations.length} holds</span>
              </div>
              <div tabIndex={0} role="region" aria-labelledby="res-table-caption" className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Volume</th>
                      <th>Member</th>
                      <th>Queue #</th>
                      <th>Expires</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <tr key={r.id}>
                        <th>{r.bookTitle}</th>
                        <td>{r.memberName}</td>
                        <td className="mono">#{r.queuePosition}</td>
                        <td className="mono">{new Date(r.expiresAt).toLocaleDateString()}</td>
                        <td style={{ display: 'flex', gap: '0.4rem' }}>
                          {r.status <= 2 && (
                            <>
                              <button type="button" className="btn btn-primary" onClick={() => handleFulfillReservation(r.id)}>Fulfill</button>
                              <button type="button" className="btn" onClick={() => handleCancelReservation(r.id)}>Cancel</button>
                            </>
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

        {tab === 'lists' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <section className="panel">
              <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.02rem' }}>Create Curated Reading List</h2>
              </div>
              <form onSubmit={handleCreateReadingList} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
                <div className="field" style={{ flex: '1 1 180px' }}>
                  <label htmlFor="rl-member">Curator</label>
                  <select id="rl-member" className="select" value={newListMemberId} onChange={(e) => setNewListMemberId(Number(e.target.value))}>
                    {members.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}
                  </select>
                </div>
                <div className="field" style={{ flex: '1 1 200px' }}>
                  <label htmlFor="rl-name">List Name</label>
                  <input id="rl-name" className="input" placeholder="e.g. Systems Engineering" value={newListName} onChange={(e) => setNewListName(e.target.value)} required />
                </div>
                <div className="field" style={{ flex: '2 1 240px' }}>
                  <label htmlFor="rl-desc">Description</label>
                  <input id="rl-desc" className="input" placeholder="Optional notes" value={newListDesc} onChange={(e) => setNewListDesc(e.target.value)} />
                </div>
                <button type="submit" className="btn btn-primary">Create List</button>
              </form>
            </section>

            <div className="grid-2">
              {readingLists.map((list) => (
                <section key={list.id} className="panel">
                  <div className="panel-header">
                    <div>
                      <h3 style={{ fontSize: '1.02rem' }}>{list.name}</h3>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Curated by {list.memberName}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={async () => {
                        await api.deleteReadingList(list.id);
                        notify('Reading list deleted.');
                        loadAll();
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {list.description && <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 0 }}>{list.description}</p>}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {list.items.length === 0 ? (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No volumes yet — open any book in Catalog to save it here.</span>
                    ) : (
                      list.items.map((item) => (
                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0.7rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', fontSize: '0.84rem' }}>
                          <div>
                            <strong>{item.bookTitle}</strong> <span style={{ color: 'var(--text-secondary)' }}>— {item.authorName}</span>
                          </div>
                          <button
                            type="button"
                            className="btn"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                            onClick={async () => {
                              await api.removeBookFromReadingList(list.id, item.bookId);
                              loadAll();
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}

        {tab === 'members' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <section className="panel">
              <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.02rem' }}>Register New Member</h2>
              </div>
              <form onSubmit={handleCreateMember} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
                <div className="field" style={{ flex: '1 1 200px' }}>
                  <label htmlFor="m-name">Full Name</label>
                  <input id="m-name" className="input" value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} required />
                </div>
                <div className="field" style={{ flex: '1 1 220px' }}>
                  <label htmlFor="m-email">Email</label>
                  <input id="m-email" type="email" className="input" value={newMemberEmail} onChange={(e) => setNewMemberEmail(e.target.value)} required />
                </div>
                <div className="field" style={{ width: 160 }}>
                  <label htmlFor="m-tier">Tier</label>
                  <select id="m-tier" className="select" value={newMemberTier} onChange={(e) => setNewMemberTier(Number(e.target.value))}>
                    <option value={1}>Standard (3)</option>
                    <option value={2}>Scholar (5)</option>
                    <option value={3}>Researcher (8)</option>
                    <option value={4}>Faculty (12)</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary">Register Member</button>
              </form>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2 id="members-table-caption" style={{ fontSize: '1.05rem' }}>Registered Members</h2>
                <span className="badge mono">{members.length} members</span>
              </div>
              <div tabIndex={0} role="region" aria-labelledby="members-table-caption" className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Code</th>
                      <th>Tier</th>
                      <th>Quota</th>
                      <th>Status</th>
                      <th>Fines</th>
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
                        <td>
                          <span className={`badge ${m.isActive ? 'available' : 'unavailable'}`}>
                            {m.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="mono" style={{ color: m.outstandingFines > 0 ? 'var(--status-danger)' : 'var(--status-success)' }}>
                          ${m.outstandingFines.toFixed(2)}
                        </td>
                        <td style={{ display: 'flex', gap: '0.4rem' }}>
                          <button type="button" className="btn" onClick={() => setCardMember(m)} title="Digital Library Card">
                            <IdCard size={14} /> Card
                          </button>
                          <button type="button" className="btn" onClick={() => handleToggleMember(m)}>
                            {m.isActive ? 'Suspend' : 'Activate'}
                          </button>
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
          </div>
        )}

        {tab === 'branches' && (
          <div className="grid-2">
            <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="panel-header" style={{ marginBottom: 0 }}>
                <h2 style={{ fontSize: '1.05rem' }}>Library Branches</h2>
              </div>
              <form onSubmit={handleCreateBranch} className="form-grid">
                <input className="input" placeholder="Branch Name" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} required />
                <input className="input" placeholder="Code (e.g. KAZ-04)" value={newBranchCode} onChange={(e) => setNewBranchCode(e.target.value)} required />
                <input className="input" placeholder="Address" value={newBranchAddress} onChange={(e) => setNewBranchAddress(e.target.value)} />
                <button type="submit" className="btn btn-primary">Add Branch</button>
              </form>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {branches.map((br) => (
                  <div key={br.id} className="panel" style={{ background: 'var(--bg-elevated)', padding: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <strong>{br.name}</strong>
                      <span className="badge mono">{br.code}</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {br.address}, {br.city} • {br.openingHours}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      {br.seatingCapacity} seats • {br.bookCount} titles
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="panel-header" style={{ marginBottom: 0 }}>
                  <h2 style={{ fontSize: '1.05rem' }}>Authors</h2>
                </div>
                <form onSubmit={handleCreateAuthor} className="form-grid">
                  <input className="input" placeholder="First Name" value={newAuthorFirst} onChange={(e) => setNewAuthorFirst(e.target.value)} required />
                  <input className="input" placeholder="Last Name" value={newAuthorLast} onChange={(e) => setNewAuthorLast(e.target.value)} required />
                  <input className="input" placeholder="Nationality" value={newAuthorNat} onChange={(e) => setNewAuthorNat(e.target.value)} />
                  <button type="submit" className="btn btn-primary">Add Author</button>
                </form>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: 260, overflowY: 'auto' }}>
                  {authors.map((a) => (
                    <div key={a.id} className="panel" style={{ background: 'var(--bg-elevated)', padding: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                        <strong>{a.fullName}</strong>
                        <span className="badge">{a.nationality || 'Author'}</span>
                      </div>
                      {a.bio && <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{a.bio}</p>}
                    </div>
                  ))}
                </div>
              </section>

              <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="panel-header" style={{ marginBottom: 0 }}>
                  <h2 style={{ fontSize: '1.05rem' }}>Knowledge Categories</h2>
                </div>
                <form onSubmit={handleCreateCategory} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input className="input" placeholder="New Category Name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} required />
                  <button type="submit" className="btn btn-primary">Add</button>
                </form>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {categories.map((c) => (
                    <span key={c.id} className="badge">{c.name} ({c.bookCount})</span>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      <BookDetailModal
        book={selectedBook}
        members={members}
        readingLists={readingLists}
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
          notify(`Welcome, ${auth.fullName}!`);
        }}
      />

      <MemberCardModal member={cardMember} onClose={() => setCardMember(null)} />

      <dialog ref={mobileDrawerRef} className="mobile-drawer" closedby="any" aria-label="Mobile Navigation">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="brand" style={{ padding: 0 }}>
            <img src="/assets/library-emblem.jpg" alt="LibraryCore emblem" className="brand-emblem" />
            <div>
              <div className="brand-title">LibraryCore</div>
              <div className="brand-sub">Clean Arch OS</div>
            </div>
          </div>
          <button type="button" className="btn" onClick={closeMobileDrawer} aria-label="Close menu" autoFocus>
            <X size={16} />
          </button>
        </div>

        <nav className="nav-list" aria-label="Mobile Navigation Links">
          <button type="button" className={`nav-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => navigateTo('overview')}>
            <LayoutDashboard size={16} /> Overview
          </button>
          <button type="button" className={`nav-btn ${tab === 'catalog' ? 'active' : ''}`} onClick={() => navigateTo('catalog')}>
            <BookOpen size={16} /> Catalog
          </button>
          <button type="button" className={`nav-btn ${tab === 'floor3d' ? 'active' : ''}`} onClick={() => navigateTo('floor3d')}>
            <Box size={16} /> 3D Floor & Shelves
          </button>
          <button type="button" className={`nav-btn ${tab === 'circulation' ? 'active' : ''}`} onClick={() => navigateTo('circulation')}>
            <BookMarked size={16} /> Circulation Desk
          </button>
          <button type="button" className={`nav-btn ${tab === 'lists' ? 'active' : ''}`} onClick={() => navigateTo('lists')}>
            <ListChecks size={16} /> Reading Lists
          </button>
          <button type="button" className={`nav-btn ${tab === 'members' ? 'active' : ''}`} onClick={() => navigateTo('members')}>
            <Users size={16} /> Members & Fines
          </button>
          <button type="button" className={`nav-btn ${tab === 'branches' ? 'active' : ''}`} onClick={() => navigateTo('branches')}>
            <Building2 size={16} /> Branches & Authors
          </button>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <ThemeToggle />
          {user ? (
            <button type="button" className="btn" onClick={() => { logout(); closeMobileDrawer(); }}>
              <LogOut size={15} />
              <span>{user.username}</span>
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => { closeMobileDrawer(); setShowAuth(true); }}>
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </dialog>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

export default App;
