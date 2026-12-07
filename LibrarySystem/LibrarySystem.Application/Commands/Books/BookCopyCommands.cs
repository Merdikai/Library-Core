using LibrarySystem.Application.DTOs;
using LibrarySystem.Domain.Enums;
using MediatR;

namespace LibrarySystem.Application.Commands.Books;

public sealed record AddBookCopyCommand(
    int BookId,
    int? BranchId,
    string? Barcode,
    BookCondition Condition,
    string? ShelfCode
) : IRequest<BookCopyDto>;

public sealed record UpdateBookCopyConditionCommand(
    int CopyId,
    BookCondition Condition,
    bool IsAvailable
) : IRequest<BookCopyDto>;
