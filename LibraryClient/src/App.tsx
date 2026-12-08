import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  BookMarked,
  BookOpen,
  Building2,
  Box,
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
import { AddBookModal } from './components/AddBookModal';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { AuthModal } from './components/AuthModal';
import { BookDetailModal, type RoleView } from './components/BookDetailModal';
import { MemberCardModal } from './components/MemberCardModal';
import { ThemeToggle } from './components/ThemeToggle';
import { LibraryAtrium3D } from './components/three/LibraryAtrium3D';
import { ShelfNavigator3D } from './components/three/ShelfNavigator3D';
import { api } from './services/api';
import { resolveBookCoverUrl } from './three/coverResolver';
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
  const [myProfile, setMyProfile] = useState<MemberDto | null>(null);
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

  const [checkoutMemberId, setCheckoutMemberId] = useState<number>(1);
  const [checkoutBookId, setCheckoutBookId] = useState<number>(1);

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

  const roleView: RoleView = user?.role === 2 || user?.role === 3 ? 'staff' : user ? 'reader' : 'guest';

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3600);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      // Public catalog data (always allowed)
      const [bk, au, ca, br] = await Promise.all([
        api.getBooks({ search, categoryId: selectedCategory || undefined, availableOnly: availableOnly || undefined, sortBy, pageSize: 36 }),
        api.getAuthors(),
        api.getCategories(),
        api.getBranches(),
      ]);
      setBooks(bk.items);
      setAuthors(au);
      setCategories(ca);
      setBranches(br);
      setApiOnline(true);

      if (roleView === 'staff') {
        const [an, mb, ln, rs, rl, al] = await Promise.all([
          api.getAnalytics(),
          api.getMembers(),
          api.getLoans(),
          api.getReservations(),
          api.getReadingLists(),
          api.getAuditLogs(12),
        ]);
        setAnalytics(an);
        setMembers(mb.items);
        setLoans(ln.items);
        setReservations(rs);
        setReadingLists(rl);
        setAuditLogs(al);
        setMyProfile(null);
        setNotifications([]);
      } else if (roleView === 'reader') {
        const [profile, myLoans, myRes, rl, notif] = await Promise.all([
          api.getMyProfile().catch(() => null),
          api.getMyLoans().catch(() => ({ items: [] as LoanDto[] })),
          api.getMyReservations().catch(() => [] as ReservationDto[]),
          api.getReadingLists().catch(() => [] as ReadingListDto[]),
          api.getMyNotifications().catch(() => [] as NotificationDto[]),
        ]);
        setMyProfile(profile);
        setLoans(myLoans.items);
        setReservations(myRes);
        setReadingLists(rl);
        setNotifications(notif);
        setAnalytics(null);
        setMembers([]);
        setAuditLogs([]);
      } else {
        setAnalytics(null);
        setMembers([]);
        setLoans([]);
        setReservations([]);
        setReadingLists([]);
        setNotifications([]);
        setAuditLogs([]);
        setMyProfile(null);
      }
    } catch {
      setApiOnline(false);
    }
  }, [search, selectedCategory, availableOnly, sortBy, roleView]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Reset tab if user logs out or switches to a role that cannot access current tab
  useEffect(() => {
    if (roleView === 'guest' && (tab === 'circulation' || tab === 'lists' || tab === 'members')) {
      setTab('overview');
    } else if (roleView === 'reader' && tab === 'members') {
      setTab('overview');
    }
  }, [roleView, tab]);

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
      notify(`Scanned ${res.scannedCount} overdue loans (${res.newlyFlaggedCount} newly flagged).`);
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
      const targetMemberId = roleView === 'staff' ? newListMemberId : (user?.memberId ?? 0);
      await api.createReadingList({ memberId: targetMemberId, name: newListName, description: newListDesc });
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
    await api.markMyNotificationsRead();
    setNotifications([]);
    setShowNotifications(false);
    notify('Notifications cleared.');
  };

  const logout = () => {
    localStorage.removeItem('librarycore_token');
    localStorage.removeItem('librarycore_user');
    setUser(null);
    setTab('overview');
    notify('Signed out.');
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'The Atrium', icon: <LayoutDashboard size={14} /> },
    { id: 'catalog', label: 'Catalog', icon: <BookOpen size={14} /> },
    { id: 'floor3d', label: '3D Room', icon: <Box size={14} /> },
    ...(roleView !== 'guest'
      ? [
        { id: 'circulation' as Tab, label: roleView === 'staff' ? 'Circulation' : 'My Loans', icon: <BookMarked size={14} /> },
        { id: 'lists' as Tab, label: roleView === 'staff' ? 'Lists' : 'My Lists', icon: <ListChecks size={14} /> },
      ]
      : []),
    ...(roleView === 'staff' ? [{ id: 'members' as Tab, label: 'Members', icon: <Users size={14} /> }] : []),
    { id: 'branches', label: 'Branches', icon: <Building2 size={14} /> },
  ];

  const featuredSpotlight = (analytics?.topRatedBooks ?? books)[0];

  return (
    <div className="site-wrapper">
      <header className="masthead">
        <div className="masthead-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <button type="button" className="btn mobile-only" onClick={openMobileDrawer} aria-label="Open menu">
              <Menu size={16} />
            </button>
            <button type="button" className="brand-lockup" onClick={() => setTab('overview')}>
              <img src="/assets/library-emblem.jpg" alt="LibraryCore" className="brand-emblem" />
              <span className="brand-name">LibraryCore</span>
            </button>
          </div>

          <nav className="pill-nav" aria-label="Primary Navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pill-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="masthead-actions">
            {user && (
              <span className="badge hide-sm">
                {roleView === 'staff' ? 'Staff / Admin' : 'Reader'}
              </span>
            )}
            <span className="badge hide-sm" title={apiOnline ? 'API Connected' : 'API Offline'}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: apiOnline ? 'var(--status-success)' : 'var(--status-danger)' }} />
              {apiOnline ? 'Live' : 'Offline'}
            </span>
            {roleView === 'reader' && (
              <button type="button" className="btn" onClick={() => setShowNotifications((s) => !s)} aria-label="Notifications">
                <Bell size={14} />
                <span className="mono">{notifications.length}</span>
              </button>
            )}
            <span className="hide-sm"><ThemeToggle /></span>
            {user ? (
              <button type="button" className="btn hide-sm" onClick={logout}>
                <LogOut size={14} />
                <span>{user.username}</span>
              </button>
            ) : (
              <button type="button" className="btn btn-primary hide-sm" onClick={() => setShowAuth(true)}>
                <LogIn size={14} />
                <span>Sign In</span>
              </button>
            )}
            {roleView === 'staff' && (
              <button type="button" className="btn btn-primary" onClick={() => setShowAddBook(true)}>
                <Plus size={14} /> <span className="hide-sm">Catalog</span>
              </button>
            )}

            {showNotifications && roleView === 'reader' && (
              <div className="panel" style={{ position: 'absolute', top: '120%', right: 0, width: 310, zIndex: 50 }}>
                <div className="panel-header" style={{ marginBottom: '0.6rem' }}>
                  <strong style={{ fontSize: '0.86rem' }}>My Notifications ({notifications.length})</strong>
                  {notifications.length > 0 && (
                    <button type="button" className="btn" style={{ padding: '0.2rem 0.5rem', minHeight: 28, fontSize: '0.72rem' }} onClick={handleMarkAllRead}>
                      Mark read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>All caught up.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {notifications.map((n) => (
                      <div key={n.id} style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-elevated)', fontSize: '0.78rem' }}>
                        <div style={{ fontWeight: 600 }}>{n.title}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>{n.message}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="page-container">
        {tab === 'overview' && (
          <>
            <section className="bento-hero">
              <div className="bento-headline-tile">
                <div>
                  <span className="eyebrow">
                    {roleView === 'staff' ? 'Staff Command • Vol. 2026' : roleView === 'reader' ? `Reader Portal • ${user?.fullName}` : 'Public Archive • Vol. 2026'}
                  </span>
                  <h1 className="display-title" style={{ marginTop: '0.65rem' }}>
                    A Living Archive of Human Thought.
                  </h1>
                </div>
                <p className="editorial-lead">
                  {roleView === 'staff'
                    ? 'Manage multi-branch collections, physical barcoded inventory, circulation, and member governance.'
                    : 'Explore curated engineering monographs, Ethiopian literary landmarks, and interactive 3D editions.'}
                </p>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary" onClick={() => setTab('catalog')}>Browse Exhibition</button>
                  <button type="button" className="btn" onClick={() => setTab('floor3d')}>Enter 3D Room</button>
                  {roleView === 'guest' && (
                    <button type="button" className="btn" onClick={() => setShowAuth(true)}>
                      <LogIn size={14} /> Member Sign In
                    </button>
                  )}
                  <button type="button" className="btn" onClick={loadAll} title="Sync"><RefreshCw size={14} /></button>
                </div>
              </div>

              <div className="bento-stage-tile">
                <LibraryAtrium3D />
              </div>
            </section>

            {roleView === 'staff' && (
              <>
                <section className="telemetry-strip" aria-label="System Telemetry">
                  <div className="telemetry-cell">
                    <span className="telemetry-label">Cataloged Titles</span>
                    <span className="telemetry-num">{analytics?.totalBooks ?? books.length}</span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {analytics?.availableCopies ?? 0} of {analytics?.totalCopies ?? 0} on shelf
                    </span>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">Active Circulation</span>
                    <span className="telemetry-num">{analytics?.activeLoans ?? 0}</span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {analytics?.overdueLoans ?? 0} overdue • {analytics?.pendingReservations ?? 0} holds
                    </span>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">Registered Members</span>
                    <span className="telemetry-num">{analytics?.activeMembers ?? members.length}</span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      Across {branches.length} branches
                    </span>
                  </div>
                  <div className="telemetry-cell">
                    <span className="telemetry-label">Ledger Fines</span>
                    <span className="telemetry-num">${(analytics?.totalOutstandingFines ?? 0).toFixed(2)}</span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      ${(analytics?.totalFinesCollected ?? 0).toFixed(2)} settled
                    </span>
                  </div>
                </section>

                <section className="bento-mosaic">
                  <div className="bento-span-7">
                    {analytics && (
                      <AnalyticsCharts monthly={analytics.monthlyCirculation} categories={analytics.categoryBreakdown} />
                    )}
                  </div>

                  <div className="bento-span-5" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {featuredSpotlight && (
                      <article className="panel" style={{ display: 'grid', gridTemplateColumns: '108px 1fr', gap: '1.1rem', alignItems: 'center', cursor: 'pointer' }} onClick={() => setSelectedBook(featuredSpotlight)}>
                        <img
                          src={resolveBookCoverUrl(featuredSpotlight)}
                          alt={featuredSpotlight.title}
                          style={{ width: 108, aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 'var(--radius-sm)', boxShadow: 'var(--shadow-book)' }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <span className="eyebrow">Curator's Spotlight</span>
                          <h3 style={{ fontSize: '1.15rem' }}>{featuredSpotlight.title}</h3>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{featuredSpotlight.authorName}</span>
                          <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            Shelf {featuredSpotlight.shelfLocation} • ★ {featuredSpotlight.averageRating.toFixed(1)}
                          </span>
                        </div>
                      </article>
                    )}

                    <section className="panel">
                      <div className="panel-header" style={{ marginBottom: '0.65rem' }}>
                        <h3 style={{ fontSize: '1.02rem' }}>Security &amp; Audit Ledger</h3>
                        <span className="badge mono">{auditLogs.length} events</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: 190, overflowY: 'auto' }}>
                        {auditLogs.map((log) => (
                          <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.6rem', fontSize: '0.78rem', paddingBottom: '0.4rem', borderBottom: '1px solid var(--border-hairline)' }}>
                            <div>
                              <span className="mono badge" style={{ marginInlineEnd: '0.4rem' }}>{log.action}</span>
                              <span>{log.details}</span>
                            </div>
                            <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.7rem', whiteSpace: 'nowrap' }}>
                              {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                </section>
              </>
            )}

            {roleView !== 'staff' && (
              <section className="bento-mosaic">
                {featuredSpotlight && (
                  <article className="panel bento-span-6" style={{ display: 'grid', gridTemplateColumns: '112px 1fr', gap: '1.15rem', alignItems: 'center', cursor: 'pointer' }} onClick={() => setSelectedBook(featuredSpotlight)}>
                    <img
                      src={resolveBookCoverUrl(featuredSpotlight)}
                      alt={featuredSpotlight.title}
                      style={{ width: 112, aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 'var(--radius-sm)', boxShadow: 'var(--shadow-book)' }}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <span className="eyebrow">Curator's Spotlight</span>
                      <h3 style={{ fontSize: '1.2rem' }}>{featuredSpotlight.title}</h3>
                      <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{featuredSpotlight.authorName}</span>
                      <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Shelf {featuredSpotlight.shelfLocation} • ★ {featuredSpotlight.averageRating.toFixed(1)}
                      </span>
                    </div>
                  </article>
                )}

                {roleView === 'reader' && myProfile ? (
                  <section className="panel bento-span-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
                    <div className="panel-header" style={{ marginBottom: 0 }}>
                      <div>
                        <span className="eyebrow">My Membership</span>
                        <h3 style={{ fontSize: '1.15rem', marginTop: '0.2rem' }}>{myProfile.fullName}</h3>
                      </div>
                      <button type="button" className="btn" onClick={() => setCardMember(myProfile)}>
                        <IdCard size={14} /> Digital Card
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <span className="badge mono">{myProfile.memberCode}</span>
                      <span className="badge">{TIER_LABELS[myProfile.tier]}</span>
                      <span className="badge mono">{myProfile.activeLoanCount} / {myProfile.maxBooksAllowed} active loans</span>
                      <span className={`badge mono ${myProfile.outstandingFines > 0 ? 'unavailable' : 'available'}`}>
                        Fines: ${myProfile.outstandingFines.toFixed(2)}
                      </span>
                    </div>
                  </section>
                ) : (
                  <section className="panel bento-span-6" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
                    <div>
                      <span className="eyebrow">Public Membership</span>
                      <h3 style={{ fontSize: '1.15rem', marginTop: '0.2rem' }}>Join LibraryCore</h3>
                      <p style={{ margin: '0.35rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        Create a free reader account to borrow volumes, place holds, curate reading lists, and get your digital library card.
                      </p>
                    </div>
                    <button type="button" className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => setShowAuth(true)}>
                      <LogIn size={14} /> Sign In or Sign Up
                    </button>
                  </section>
                )}
              </section>
            )}
          </>
        )}

        {tab === 'catalog' && (
          <>
            <div className="page-band">
              <div>
                <span className="eyebrow">Exhibition Collection</span>
                <h1 className="page-band-title">Knowledge Catalog</h1>
                <p className="page-band-sub">Browse monographs, classics, and live shelf availability across all branches.</p>
              </div>
              {roleView === 'staff' && (
                <button type="button" className="btn btn-primary" onClick={() => setShowAddBook(true)}>
                  <Plus size={14} /> Add Volume
                </button>
              )}
            </div>
            <section className="catalog-shell">
            <aside className="filter-rail">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.1rem' }}>Filter Archive</h2>
                <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{books.length} vols</span>
              </div>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  ref={searchInputRef}
                  className="input"
                  style={{ paddingLeft: '2rem' }}
                  placeholder="Title, ISBN, author..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="cat-select">Domain</label>
                <select id="cat-select" className="select" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
                  <option value="">All Domains</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="sort-select">Order</label>
                <select id="sort-select" className="select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="title">Title A–Z</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest</option>
                  <option value="available">Availability</option>
                </select>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', cursor: 'pointer' }}>
                <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
                Available Only
              </label>
              {roleView === 'staff' && (
                <a href={api.exportCatalogCsvUrl()} download className="btn" style={{ textDecoration: 'none', width: '100%' }}>
                  <Download size={14} /> Export CSV
                </a>
              )}
            </aside>

            <div className="exhibition-grid">
              {books.map((book) => (
                <article key={book.id} className="exhibition-card" onClick={() => setSelectedBook(book)}>
                  <div className="exhibition-cover-wrap">
                    <img src={resolveBookCoverUrl(book)} alt={`${book.title} cover`} loading="lazy" />
                    <span className="exhibition-avail-dot">
                      {book.availableCopies}/{book.totalCopies} avail
                    </span>
                  </div>
                  <div>
                    <span className="eyebrow" style={{ fontSize: '0.66rem' }}>{book.categoryName}</span>
                    <h3 style={{ fontSize: '1.06rem', marginTop: '0.15rem' }}>{book.title}</h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{book.authorName}</div>
                    <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      ★ {book.averageRating.toFixed(1)} • {book.shelfLocation || 'Main'}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
          </>
        )}

        {tab === 'floor3d' && (
          <>
            <div className="page-band">
              <div>
                <span className="eyebrow">Spatial Archive</span>
                <h1 className="page-band-title">3D Reading Room</h1>
                <p className="page-band-sub">Orbit the walnut alcoves and click any hardcover volume to inspect or borrow.</p>
              </div>
            </div>
            <ShelfNavigator3D books={books} onSelectBook={setSelectedBook} />
          </>
        )}

        {tab === 'circulation' && roleView !== 'guest' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="page-band">
              <div>
                <span className="eyebrow">{roleView === 'staff' ? 'Staff Operations' : 'Personal Ledger'}</span>
                <h1 className="page-band-title">{roleView === 'staff' ? 'Circulation Desk' : 'My Loans & Holds'}</h1>
                <p className="page-band-sub">
                  {roleView === 'staff' ? 'Check out volumes, scan overdue accounts, and manage reservation queues.' : 'Track your active loans, renew due dates, and manage holds.'}
                </p>
              </div>
            </div>
            {roleView === 'staff' && (
              <section className="panel">
                <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
                  <h2 style={{ fontSize: '1.15rem' }}>Staff Circulation Desk</h2>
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
                    <label htmlFor="qc-book">Volume</label>
                    <select id="qc-book" className="select" value={checkoutBookId} onChange={(e) => setCheckoutBookId(Number(e.target.value))}>
                      {books.map((b) => <option key={b.id} value={b.id}>{b.title} ({b.availableCopies} avail)</option>)}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary">Check Out Volume</button>
                </form>
              </section>
            )}

            <section className="panel">
              <div className="panel-header">
                <h2 id="loans-table-caption" style={{ fontSize: '1.15rem' }}>
                  {roleView === 'staff' ? 'All Active & Recent Loans' : 'My Borrowed Volumes'}
                </h2>
                <span className="badge mono">{loans.length} records</span>
              </div>
              <div tabIndex={0} role="region" aria-labelledby="loans-table-caption" className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Book</th>
                      {roleView === 'staff' && <th>Member</th>}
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
                        {roleView === 'staff' && (
                          <td>{loan.memberName} <span className="mono" style={{ color: 'var(--text-muted)' }}>({loan.memberCode})</span></td>
                        )}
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
                              {roleView === 'staff' && (
                                <button type="button" className="btn btn-primary" onClick={() => handleReturnLoan(loan.id)}>Return</button>
                              )}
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
                <h2 id="res-table-caption" style={{ fontSize: '1.15rem' }}>
                  {roleView === 'staff' ? 'Reservation Queue' : 'My Reservations'}
                </h2>
                <span className="badge amber mono">{reservations.length} holds</span>
              </div>
              <div tabIndex={0} role="region" aria-labelledby="res-table-caption" className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Volume</th>
                      {roleView === 'staff' && <th>Member</th>}
                      <th>Queue #</th>
                      <th>Expires</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <tr key={r.id}>
                        <th>{r.bookTitle}</th>
                        {roleView === 'staff' && <td>{r.memberName}</td>}
                        <td className="mono">#{r.queuePosition}</td>
                        <td className="mono">{new Date(r.expiresAt).toLocaleDateString()}</td>
                        <td style={{ display: 'flex', gap: '0.4rem' }}>
                          {r.status <= 2 && (
                            <>
                              {roleView === 'staff' && (
                                <button type="button" className="btn btn-primary" onClick={() => handleFulfillReservation(r.id)}>Fulfill</button>
                              )}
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

        {tab === 'lists' && roleView !== 'guest' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="page-band">
              <div>
                <span className="eyebrow">Curated Collections</span>
                <h1 className="page-band-title">{roleView === 'staff' ? 'Reading Lists' : 'My Reading Lists'}</h1>
                <p className="page-band-sub">Organize reading syllabi, research bibliographies, and personal bookmarks.</p>
              </div>
            </div>
            <section className="panel">
              <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.15rem' }}>Create Curated Reading List</h2>
              </div>
              <form onSubmit={handleCreateReadingList} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'end' }}>
                {roleView === 'staff' && (
                  <div className="field" style={{ flex: '1 1 180px' }}>
                    <label htmlFor="rl-member">Curator</label>
                    <select id="rl-member" className="select" value={newListMemberId} onChange={(e) => setNewListMemberId(Number(e.target.value))}>
                      {members.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}
                    </select>
                  </div>
                )}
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
              {readingLists.map((list) => {
                const canEdit = roleView === 'staff' || list.memberId === user?.memberId;
                return (
                  <section key={list.id} className="panel">
                    <div className="panel-header">
                      <div>
                        <h3 style={{ fontSize: '1.1rem' }}>{list.name}</h3>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Curated by {list.memberName}</span>
                      </div>
                      {canEdit && (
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
                      )}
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
                            {canEdit && (
                              <button
                                type="button"
                                className="btn"
                                style={{ padding: '0.25rem 0.6rem', minHeight: 28, fontSize: '0.75rem' }}
                                onClick={async () => {
                                  await api.removeBookFromReadingList(list.id, item.bookId);
                                  loadAll();
                                }}
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'members' && roleView === 'staff' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="page-band">
              <div>
                <span className="eyebrow">Governance &amp; Tiers</span>
                <h1 className="page-band-title">Member Registry</h1>
                <p className="page-band-sub">Register readers, manage tier quotas, settle fines, and issue digital cards.</p>
              </div>
            </div>
            <section className="panel">
              <div className="panel-header" style={{ marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.15rem' }}>Register New Member</h2>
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
                <h2 id="members-table-caption" style={{ fontSize: '1.15rem' }}>Member Registry</h2>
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
          <>
            <div className="page-band">
              <div>
                <span className="eyebrow">Network &amp; Contributors</span>
                <h1 className="page-band-title">Branches, Authors &amp; Domains</h1>
                <p className="page-band-sub">Explore physical reading locations, featured authors, and subject classifications.</p>
              </div>
            </div>
            <div className="grid-2">
            <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div className="panel-header" style={{ marginBottom: 0 }}>
                <h2 style={{ fontSize: '1.15rem' }}>Library Branches</h2>
              </div>
              {roleView === 'staff' && (
                <form onSubmit={handleCreateBranch} className="form-grid">
                  <input className="input" placeholder="Branch Name" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} required />
                  <input className="input" placeholder="Code (e.g. KAZ-04)" value={newBranchCode} onChange={(e) => setNewBranchCode(e.target.value)} required />
                  <input className="input" placeholder="Address" value={newBranchAddress} onChange={(e) => setNewBranchAddress(e.target.value)} />
                  <button type="submit" className="btn btn-primary">Add Branch</button>
                </form>
              )}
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
                  <h2 style={{ fontSize: '1.15rem' }}>Authors</h2>
                </div>
                {roleView === 'staff' && (
                  <form onSubmit={handleCreateAuthor} className="form-grid">
                    <input className="input" placeholder="First Name" value={newAuthorFirst} onChange={(e) => setNewAuthorFirst(e.target.value)} required />
                    <input className="input" placeholder="Last Name" value={newAuthorLast} onChange={(e) => setNewAuthorLast(e.target.value)} required />
                    <input className="input" placeholder="Nationality" value={newAuthorNat} onChange={(e) => setNewAuthorNat(e.target.value)} />
                    <button type="submit" className="btn btn-primary">Add Author</button>
                  </form>
                )}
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
                  <h2 style={{ fontSize: '1.15rem' }}>Knowledge Domains</h2>
                </div>
                {roleView === 'staff' && (
                  <form onSubmit={handleCreateCategory} style={{ display: 'flex', gap: '0.5rem' }}>
                    <input className="input" placeholder="New Category Name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} required />
                    <button type="submit" className="btn btn-primary">Add</button>
                  </form>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {categories.map((c) => (
                    <span key={c.id} className="badge">{c.name} ({c.bookCount})</span>
                  ))}
                </div>
              </section>
            </div>
          </div>
          </>
        )}
      </main>

      <BookDetailModal
        book={selectedBook}
        roleView={roleView}
        currentMemberId={user?.memberId}
        members={members}
        readingLists={readingLists}
        onRequireAuth={() => setShowAuth(true)}
        onClose={() => setSelectedBook(null)}
        onActionSuccess={(msg) => {
          notify(msg);
          loadAll();
        }}
      />

      {roleView === 'staff' && (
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
      )}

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
          <div className="brand-lockup">
            <img src="/assets/library-emblem.jpg" alt="LibraryCore" className="brand-emblem" />
            <span className="brand-name">LibraryCore</span>
          </div>
          <button type="button" className="btn" onClick={closeMobileDrawer} aria-label="Close menu" autoFocus>
            <X size={16} />
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }} aria-label="Mobile Links">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`pill-btn ${tab === item.id ? 'active' : ''}`}
              style={{ justifyContent: 'flex-start', borderRadius: 'var(--radius-sm)', padding: '0.65rem 0.85rem' }}
              onClick={() => navigateTo(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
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
