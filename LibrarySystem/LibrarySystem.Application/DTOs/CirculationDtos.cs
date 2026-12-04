using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Application.DTOs;

public sealed record MemberDto(
    int Id,
    string MemberCode,
    string FullName,
    string Email,
    string? PhoneNumber,
    string? Address,
    string? AvatarUrl,
    DateTime JoinedAt,
    DateTime? MembershipExpiresAt,
    MemberTier Tier,
    MemberStatus Status,
    int MaxBooksAllowed,
    decimal OutstandingFines,
    bool IsActive,
    int ActiveLoanCount,
    int? PreferredBranchId,
    string? PreferredBranchName
);

public sealed record LoanDto(
    int Id,
    int MemberId,
    string MemberName,
    string MemberCode,
    int BookId,
    string BookTitle,
    string BookIsbn,
    string? BookCoverUrl,
    int? BranchId,
    string? BranchName,
    DateTime BorrowedAt,
    DateTime DueAt,
    DateTime? ReturnedAt,
    int RenewalCount,
    int MaxRenewals,
    decimal LateFee,
    bool IsFinePaid,
    LoanStatus Status,
    bool IsOverdue,
    string? Notes
);

public sealed record ReservationDto(
    int Id,
    int BookId,
    string BookTitle,
    string BookIsbn,
    int MemberId,
    string MemberName,
    string MemberCode,
    int? BranchId,
    string? BranchName,
    DateTime ReservedAt,
    DateTime ExpiresAt,
    int QueuePosition,
    ReservationStatus Status,
    string? Notes
);

public sealed record BookReviewDto(
    int Id,
    int BookId,
    int MemberId,
    string MemberName,
    int Rating,
    string Title,
    string Comment,
    bool IsVerifiedBorrower,
    int HelpfulCount,
    DateTime CreatedAt
);

public sealed record NotificationDto(
    int Id,
    int MemberId,
    string Title,
    string Message,
    NotificationType Type,
    bool IsRead,
    DateTime CreatedAt
);

public sealed record FinePaymentDto(
    int Id,
    int MemberId,
    string MemberName,
    int? LoanId,
    decimal Amount,
    PaymentMethod Method,
    string TransactionReference,
    DateTime PaidAt,
    string? Notes
);
