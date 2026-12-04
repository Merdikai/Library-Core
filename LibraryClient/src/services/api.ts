import type {
  AuthResponseDto,
  AuthorDto,
  BookDto,
  BookReviewDto,
  BranchDto,
  CategoryDto,
  DashboardAnalyticsDto,
  LoanDto,
  MemberDto,
  PagedResult,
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
  getCategories: () => request<CategoryDto[]>('/categories'),
  getBranches: () => request<BranchDto[]>('/branches'),

  getMembers: (search = '', page = 1) =>
    request<PagedResult<MemberDto>>(`/members?search=${encodeURIComponent(search)}&page=${page}&pageSize=20`),
  createMember: (payload: Record<string, unknown>) =>
    request<MemberDto>('/members', { method: 'POST', body: JSON.stringify(payload) }),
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
  borrowBook: (payload: { memberId: number; bookId: number; branchId?: number; loanDays?: number }) =>
    request<LoanDto>('/loans/borrow', { method: 'POST', body: JSON.stringify(payload) }),
  returnBook: (loanId: number) =>
    request<LoanDto>(`/loans/${loanId}/return`, { method: 'POST', body: JSON.stringify({}) }),
  renewLoan: (loanId: number) =>
    request<LoanDto>(`/loans/${loanId}/renew`, { method: 'POST', body: JSON.stringify({ additionalDays: 7 }) }),

  getReservations: () => request<ReservationDto[]>('/reservations'),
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
};
