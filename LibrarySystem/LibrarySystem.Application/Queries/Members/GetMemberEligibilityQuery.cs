using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Queries.Members;

public sealed record GetMemberEligibilityQuery(int MemberId) : IRequest<LoanEligibilityDto>;
