import type {
  AuditLogDto,
  AuthResponseDto,
  AuthorDto,
  BookCopyDto,
  BookDto,
  BookReviewDto,
  BranchDto,
  CategoryDto,
  DashboardAnalyticsDto,
  LoanDto,
  LoanEligibilityDto,
  MemberDto,
  NotificationDto,
  OverdueScanResultDto,
  PagedResult,
  ReadingListDto,
  ReservationDto,
} from '../types/library';

const API_BASE = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('librarycore_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      message = err.message || message;
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export const api = {
  health: () => request<{ status: string; service: string }>('/health'),
  getAnalytics: () => request<DashboardAnalyticsDto>('/analytics/dashboard'),

  getBooks: (params: Record<string, string | number | boolean | undefined>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    });
    return request<PagedResult<BookDto>>(`/books?${qs.toString()}`);
  },
  getBook: (id: number) => request<BookDto>(`/books/${id}`),
  createBook: (payload: Record<string, unknown>) =>
    request<BookDto>('/books', { method: 'POST', body: JSON.stringify(payload) }),
  adjustInventory: (id: number, deltaCopies: number) =>
    request<BookDto>(`/books/${id}/inventory`, {
      method: 'PATCH',
      body: JSON.stringify({ deltaCopies }),
    }),
  deleteBook: (id: number) => request<void>(`/books/${id}`, { method: 'DELETE' }),
  getBookReviews: (id: number) => request<BookReviewDto[]>(`/books/${id}/reviews`),
  addBookReview: (id: number, payload: { memberId: number; rating: number; title: string; comment: string }) =>
    request<BookReviewDto>(`/books/${id}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),

  getAuthors: () => request<AuthorDto[]>('/authors'),
  createAuthor: (payload: { firstName: string; lastName: string; nationality?: string; bio?: string }) =>
    request<AuthorDto>('/authors', { method: 'POST', body: JSON.stringify(payload) }),
  getCategories: () => request<CategoryDto[]>('/categories'),
  createCategory: (payload: { name: string; description?: string; accentColor?: string }) =>
    request<CategoryDto>('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  getBranches: () => request<BranchDto[]>('/branches'),
  createBranch: (payload: { name: string; code: string; address: string; city: string; phone: string; email: string; openingHours: string; seatingCapacity: number; isMainBranch: boolean }) =>
    request<BranchDto>('/branches', { method: 'POST', body: JSON.stringify(payload) }),

  getMembers: (search = '', page = 1) =>
    request<PagedResult<MemberDto>>(`/members?search=${encodeURIComponent(search)}&page=${page}&pageSize=20`),
  getMyProfile: () => request<MemberDto>('/members/me'),
  getMyEligibility: () => request<LoanEligibilityDto>('/members/me/eligibility'),
  createMember: (payload: { fullName: string; email: string; phoneNumber?: string; tier: number; preferredBranchId?: number }) =>
    request<MemberDto>('/members', { method: 'POST', body: JSON.stringify(payload) }),
  toggleMemberStatus: (id: number, isActive: boolean) =>
    request<MemberDto>(`/members/${id}/status?isActive=${isActive}`, { method: 'PATCH' }),
  payFine: (memberId: number, amount: number, method = 2) =>
    request(`/members/${memberId}/pay-fine`, {
      method: 'POST',
      body: JSON.stringify({ amount, method, notes: 'Settled via LibraryCore Desk' }),
    }),

  getLoans: (status?: number, page = 1) => {
    const qs = new URLSearchParams({ page: String(page), pageSize: '25' });
    if (status) qs.set('status', String(status));
    return request<PagedResult<LoanDto>>(`/loans?${qs.toString()}`);
  },
  getMyLoans: (page = 1) => request<PagedResult<LoanDto>>(`/loans/my?page=${page}&pageSize=25`),
  borrowBook: (payload: { memberId: number; bookId: number; branchId?: number; loanDays?: number }) =>
    request<LoanDto>('/loans/borrow', { method: 'POST', body: JSON.stringify(payload) }),
  returnBook: (loanId: number) =>
    request<LoanDto>(`/loans/${loanId}/return`, { method: 'POST', body: JSON.stringify({}) }),
  renewLoan: (loanId: number) =>
    request<LoanDto>(`/loans/${loanId}/renew`, { method: 'POST', body: JSON.stringify({ additionalDays: 7 }) }),

  getReservations: () => request<ReservationDto[]>('/reservations'),
  getMyReservations: () => request<ReservationDto[]>('/reservations/my'),
  createReservation: (payload: { bookId: number; memberId: number; branchId?: number }) =>
    request<ReservationDto>('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  fulfillReservation: (id: number) =>
    request<LoanDto>(`/reservations/${id}/fulfill`, { method: 'POST' }),
  cancelReservation: (id: number) =>
    request<ReservationDto>(`/reservations/${id}/cancel`, { method: 'POST' }),

  login: (usernameOrEmail: string, password: string) =>
    request<AuthResponseDto>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ usernameOrEmail, password }),
    }),
  register: (payload: { username: string; email: string; password: string; fullName: string }) =>
    request<AuthResponseDto>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  getReadingLists: (memberId?: number) =>
    request<ReadingListDto[]>(memberId ? `/readinglists?memberId=${memberId}` : '/readinglists'),
  createReadingList: (payload: { memberId: number; name: string; description?: string; isPublic?: boolean }) =>
    request<ReadingListDto>('/readinglists', { method: 'POST', body: JSON.stringify(payload) }),
  addBookToReadingList: (listId: number, bookId: number, personalNote?: string) =>
    request<ReadingListDto>(`/readinglists/${listId}/books`, {
      method: 'POST',
      body: JSON.stringify({ bookId, personalNote }),
    }),
  removeBookFromReadingList: (listId: number, bookId: number) =>
    request<ReadingListDto>(`/readinglists/${listId}/books/${bookId}`, { method: 'DELETE' }),
  deleteReadingList: (listId: number) =>
    request<void>(`/readinglists/${listId}`, { method: 'DELETE' }),

  getNotifications: (memberId: number) => request<NotificationDto[]>(`/notifications/member/${memberId}`),
  getMyNotifications: () => request<NotificationDto[]>('/notifications/my'),
  markAllNotificationsRead: (memberId: number) =>
    request<{ count: number }>(`/notifications/member/${memberId}/read-all`, { method: 'POST' }),
  markMyNotificationsRead: () =>
    request<{ count: number }>('/notifications/my/read-all', { method: 'POST' }),

  getAuditLogs: (count = 20) => request<AuditLogDto[]>(`/auditlogs?count=${count}`),

  getBookCopies: (bookId: number) => request<BookCopyDto[]>(`/books/${bookId}/copies`),
  addBookCopy: (bookId: number, payload: { condition?: number; shelfCode?: string }) =>
    request<BookCopyDto>(`/books/${bookId}/copies`, {
      method: 'POST',
      body: JSON.stringify({ condition: payload.condition ?? 1, shelfCode: payload.shelfCode }),
    }),
  getMemberEligibility: (memberId: number) =>
    request<LoanEligibilityDto>(`/members/${memberId}/eligibility`),
  processOverdueLoans: () =>
    request<OverdueScanResultDto>('/loans/process-overdue', { method: 'POST' }),
  exportCatalogCsvUrl: () => `${API_BASE}/books/export/csv`,
};
