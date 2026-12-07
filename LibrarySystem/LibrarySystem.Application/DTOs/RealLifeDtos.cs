using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Application.DTOs;

public sealed record BookCopyDto(
    int Id,
    int BookId,
    int? BranchId,
    string Barcode,
    BookCondition Condition,
    bool IsAvailable,
    string? ShelfCode,
    DateTime AcquiredAt
);

public sealed record LoanEligibilityDto(
    int MemberId,
    string MemberName,
    bool Eligible,
    string? Reason,
    int ActiveLoansCount,
    int MaxBooksAllowed,
    decimal OutstandingFines
);

public sealed record OverdueScanResultDto(
    int ScannedCount,
    int NewlyFlaggedCount,
    decimal TotalAccruedFees,
    DateTime ProcessedAtUtc
);
