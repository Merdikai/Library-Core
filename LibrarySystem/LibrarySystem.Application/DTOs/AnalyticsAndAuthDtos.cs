using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Application.DTOs;

public sealed record DashboardAnalyticsDto(
    int TotalBooks,
    int TotalCopies,
    int AvailableCopies,
    int TotalMembers,
    int ActiveMembers,
    int ActiveLoans,
    int OverdueLoans,
    int PendingReservations,
    decimal TotalOutstandingFines,
    decimal TotalFinesCollected,
    IReadOnlyList<CategoryStatDto> CategoryBreakdown,
    IReadOnlyList<MonthlyCirculationDto> MonthlyCirculation,
    IReadOnlyList<BookDto> TopRatedBooks,
    IReadOnlyList<LoanDto> RecentLoans
);

public sealed record CategoryStatDto(
    string CategoryName,
    string AccentColor,
    int BookCount,
    int LoanCount
);

public sealed record MonthlyCirculationDto(
    string Month,
    int BorrowedCount,
    int ReturnedCount
);

public sealed record AuthResponseDto(
    string Token,
    string Username,
    string FullName,
    string Email,
    UserRole Role,
    int? MemberId,
    DateTime ExpiresAt
);
