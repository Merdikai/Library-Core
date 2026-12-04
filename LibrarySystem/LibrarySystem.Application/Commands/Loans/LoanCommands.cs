using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.Loans;

public sealed record BorrowBookCommand(
    int MemberId,
    int BookId,
    int? BranchId,
    int? LoanDays,
    string? Notes
) : IRequest<LoanDto>;

public sealed record ReturnBookCommand(
    int LoanId,
    string? Notes
) : IRequest<LoanDto>;

public sealed record RenewLoanCommand(
    int LoanId,
    int AdditionalDays = 7
) : IRequest<LoanDto>;
