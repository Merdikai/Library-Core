using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Queries.Operations;

public sealed record GetReservationsQuery(int? BookId = null, int? MemberId = null) : IRequest<IReadOnlyList<ReservationDto>>;
public sealed record GetBookReviewsQuery(int BookId) : IRequest<IReadOnlyList<BookReviewDto>>;
public sealed record GetBranchesQuery() : IRequest<IReadOnlyList<BranchDto>>;
public sealed record GetDashboardAnalyticsQuery() : IRequest<DashboardAnalyticsDto>;
