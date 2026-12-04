using LibrarySystem.Application.Common;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Domain.Enums;
using MediatR;

namespace LibrarySystem.Application.Queries.Loans;

public sealed record GetLoansPagedQuery(
    LoanStatus? Status = null,
    int? MemberId = null,
    int? BookId = null,
    int Page = 1,
    int PageSize = 15
) : IRequest<PagedResult<LoanDto>>;

public sealed record GetOverdueLoansQuery() : IRequest<IReadOnlyList<LoanDto>>;
public sealed record GetLoanByIdQuery(int Id) : IRequest<LoanDto>;
