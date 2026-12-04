using LibrarySystem.Application.Common;
using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Queries.Books;

public sealed record GetBooksPagedQuery(
    string? SearchTerm,
    int? CategoryId,
    int? AuthorId,
    int? BranchId,
    bool? AvailableOnly,
    string? SortBy = "title",
    int Page = 1,
    int PageSize = 12
) : IRequest<PagedResult<BookDto>>;

public sealed record GetBookByIdQuery(int Id) : IRequest<BookDto>;

public sealed record GetFeaturedBooksQuery(int Count = 6) : IRequest<IReadOnlyList<BookDto>>;
