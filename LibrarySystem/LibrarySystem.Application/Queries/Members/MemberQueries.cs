using LibrarySystem.Application.Common;
using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Queries.Members;

public sealed record GetMembersPagedQuery(
    string? SearchTerm = null,
    bool? ActiveOnly = null,
    int Page = 1,
    int PageSize = 15
) : IRequest<PagedResult<MemberDto>>;

public sealed record GetMemberByIdQuery(int Id) : IRequest<MemberDto>;
public sealed record GetMemberLoansQuery(int MemberId) : IRequest<IReadOnlyList<LoanDto>>;
public sealed record GetMemberNotificationsQuery(int MemberId) : IRequest<IReadOnlyList<NotificationDto>>;
