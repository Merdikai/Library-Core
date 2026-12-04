using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Queries.Operations;

public sealed record GetReadingListsQuery(int? MemberId = null) : IRequest<IReadOnlyList<ReadingListDto>>;
public sealed record GetAuditLogsQuery(int Count = 40) : IRequest<IReadOnlyList<AuditLogDto>>;
