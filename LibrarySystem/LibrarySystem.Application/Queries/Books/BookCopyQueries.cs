using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Queries.Books;

public sealed record GetBookCopiesQuery(int BookId) : IRequest<IReadOnlyList<BookCopyDto>>;
public sealed record ExportBooksCsvQuery() : IRequest<string>;
