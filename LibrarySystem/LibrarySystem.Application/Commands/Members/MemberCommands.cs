using LibrarySystem.Application.DTOs;
using LibrarySystem.Domain.Enums;
using MediatR;

namespace LibrarySystem.Application.Commands.Members;

public sealed record CreateMemberCommand(
    string FullName,
    string Email,
    string? PhoneNumber,
    string? Address,
    MemberTier Tier,
    int? PreferredBranchId
) : IRequest<MemberDto>;

public sealed record UpdateMemberCommand(
    int Id,
    string FullName,
    string Email,
    string? PhoneNumber,
    string? Address,
    MemberTier Tier,
    MemberStatus Status,
    int MaxBooksAllowed,
    int? PreferredBranchId
) : IRequest<MemberDto>;

public sealed record ToggleMemberStatusCommand(int Id, bool IsActive) : IRequest<MemberDto>;

public sealed record PayFineCommand(
    int MemberId,
    int? LoanId,
    decimal Amount,
    PaymentMethod Method,
    string? Notes
) : IRequest<FinePaymentDto>;
