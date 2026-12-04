using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Api.DTOs;

public sealed record CreateMemberRequest(
    string FullName,
    string Email,
    string? PhoneNumber,
    string? Address,
    MemberTier Tier,
    int? PreferredBranchId
);

public sealed record UpdateMemberRequest(
    string FullName,
    string Email,
    string? PhoneNumber,
    string? Address,
    MemberTier Tier,
    MemberStatus Status,
    int MaxBooksAllowed,
    int? PreferredBranchId
);

public sealed record PayFineRequest(
    int? LoanId,
    decimal Amount,
    PaymentMethod Method,
    string? Notes
);

public sealed record BorrowBookRequest(
    int MemberId,
    int BookId,
    int? BranchId,
    int? LoanDays,
    string? Notes
);

public sealed record ReturnBookRequest(string? Notes);
public sealed record RenewLoanRequest(int AdditionalDays = 7);

public sealed record CreateReservationRequest(int BookId, int MemberId, int? BranchId, string? Notes);
public sealed record AddReviewRequest(int MemberId, int Rating, string Title, string Comment);

public sealed record LoginRequest(string UsernameOrEmail, string Password);
public sealed record RegisterRequest(string Username, string Email, string Password, string FullName);
