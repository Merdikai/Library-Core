export type BookFormat = 1 | 2 | 3 | 4 | 5;
export type LoanStatus = 1 | 2 | 3 | 4 | 5;
export type ReservationStatus = 1 | 2 | 3 | 4 | 5;
export type MemberTier = 1 | 2 | 3 | 4;
export type MemberStatus = 1 | 2 | 3 | 4;
export type UserRole = 1 | 2 | 3;

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface BookDto {
  id: number;
  isbn: string;
  title: string;
  subtitle?: string;
  description?: string;
  publisher?: string;
  publicationYear: number;
  pageCount: number;
  language: string;
  coverImageUrl?: string;
  shelfLocation?: string;
  format: BookFormat;
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  totalCopies: number;
  availableCopies: number;
  authorId: number;
  authorName: string;
  categoryId: number;
  categoryName: string;
  categoryColor?: string;
  branchId?: number;
  branchName?: string;
  createdAt: string;
}

export interface AuthorDto {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  bio?: string;
  nationality?: string;
  birthDate?: string;
  photoUrl?: string;
  website?: string;
  bookCount: number;
}

export interface CategoryDto {
  id: number;
  name: string;
  slug: string;
  description?: string;
  accentColor?: string;
  iconName?: string;
  bookCount: number;
}

export interface BranchDto {
  id: number;
  name: string;
  code: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  openingHours: string;
  seatingCapacity: number;
  isMainBranch: boolean;
  isActive: boolean;
  bookCount: number;
}

export interface MemberDto {
  id: number;
  memberCode: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  avatarUrl?: string;
  joinedAt: string;
  membershipExpiresAt?: string;
  tier: MemberTier;
  status: MemberStatus;
  maxBooksAllowed: number;
  outstandingFines: number;
  isActive: boolean;
  activeLoanCount: number;
  preferredBranchId?: number;
  preferredBranchName?: string;
}

export interface LoanDto {
  id: number;
  memberId: number;
  memberName: string;
  memberCode: string;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  bookCoverUrl?: string;
  branchId?: number;
  branchName?: string;
  borrowedAt: string;
  dueAt: string;
  returnedAt?: string;
  renewalCount: number;
  maxRenewals: number;
  lateFee: number;
  isFinePaid: boolean;
  status: LoanStatus;
  isOverdue: boolean;
  notes?: string;
}

export interface ReservationDto {
  id: number;
  bookId: number;
  bookTitle: string;
  bookIsbn: string;
  memberId: number;
  memberName: string;
  memberCode: string;
  branchId?: number;
  branchName?: string;
  reservedAt: string;
  expiresAt: string;
  queuePosition: number;
  status: ReservationStatus;
  notes?: string;
}

export interface BookReviewDto {
  id: number;
  bookId: number;
  memberId: number;
  memberName: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedBorrower: boolean;
  helpfulCount: number;
  createdAt: string;
}

export interface CategoryStatDto {
  categoryName: string;
  accentColor: string;
  bookCount: number;
  loanCount: number;
}

export interface MonthlyCirculationDto {
  month: string;
  borrowedCount: number;
  returnedCount: number;
}

export interface DashboardAnalyticsDto {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  totalMembers: number;
  activeMembers: number;
  activeLoans: number;
  overdueLoans: number;
  pendingReservations: number;
  totalOutstandingFines: number;
  totalFinesCollected: number;
  categoryBreakdown: CategoryStatDto[];
  monthlyCirculation: MonthlyCirculationDto[];
  topRatedBooks: BookDto[];
  recentLoans: LoanDto[];
}

export interface AuthResponseDto {
  token: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  memberId?: number;
  expiresAt: string;
}

export interface ReadingListItemDto {
  id: number;
  bookId: number;
  bookTitle: string;
  authorName: string;
  bookIsbn: string;
  availableCopies: number;
  personalNote?: string;
}

export interface ReadingListDto {
  id: number;
  memberId: number;
  memberName: string;
  name: string;
  description?: string;
  isPublic: boolean;
  items: ReadingListItemDto[];
  createdAt: string;
}

export interface NotificationDto {
  id: number;
  memberId: number;
  title: string;
  message: string;
  type: number;
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogDto {
  id: number;
  entityName: string;
  entityId: string;
  action: string;
  performedBy: string;
  details?: string;
  createdAt: string;
}

export interface BookCopyDto {
  id: number;
  bookId: number;
  branchId?: number;
  barcode: string;
  condition: number;
  isAvailable: boolean;
  shelfCode?: string;
  acquiredAt: string;
}

export interface LoanEligibilityDto {
  memberId: number;
  memberName: string;
  eligible: boolean;
  reason?: string;
  activeLoansCount: number;
  maxBooksAllowed: number;
  outstandingFines: number;
}

export interface OverdueScanResultDto {
  scannedCount: number;
  newlyFlaggedCount: number;
  totalAccruedFees: number;
  processedAtUtc: string;
}
