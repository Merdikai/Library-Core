using LibrarySystem.Application.DTOs;
using LibrarySystem.Domain.Enums;
using MediatR;

namespace LibrarySystem.Application.Commands.Books;

public sealed record CreateBookCommand(
    string ISBN,
    string Title,
    string? Subtitle,
    string? Description,
    string? Publisher,
    int PublicationYear,
    int PageCount,
    string Language,
    string? CoverImageUrl,
    string? ShelfLocation,
    BookFormat Format,
    bool IsFeatured,
    int AuthorId,
    int CategoryId,
    int? BranchId,
    int TotalCopies
) : IRequest<BookDto>;

public sealed record UpdateBookCommand(
    int Id,
    string Title,
    string? Subtitle,
    string? Description,
    string? Publisher,
    int PublicationYear,
    int PageCount,
    string Language,
    string? CoverImageUrl,
    string? ShelfLocation,
    BookFormat Format,
    bool IsFeatured,
    int AuthorId,
    int CategoryId,
    int? BranchId
) : IRequest<BookDto>;

public sealed record DeleteBookCommand(int Id) : IRequest<bool>;

public sealed record AdjustBookInventoryCommand(int Id, int DeltaCopies) : IRequest<BookDto>;
