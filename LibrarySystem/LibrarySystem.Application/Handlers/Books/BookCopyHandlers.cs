using System.Text;
using LibrarySystem.Application.Commands.Books;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Queries.Books;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Books;

public sealed class BookCopyHandlers(IUnitOfWork unitOfWork) :
    IRequestHandler<GetBookCopiesQuery, IReadOnlyList<BookCopyDto>>,
    IRequestHandler<AddBookCopyCommand, BookCopyDto>,
    IRequestHandler<UpdateBookCopyConditionCommand, BookCopyDto>,
    IRequestHandler<ExportBooksCsvQuery, string>
{
    public async Task<IReadOnlyList<BookCopyDto>> Handle(GetBookCopiesQuery request, CancellationToken cancellationToken)
    {
        var copies = await unitOfWork.BookCopies.FindAsync(c => c.BookId == request.BookId && !c.IsDeleted, cancellationToken);
        return copies
            .OrderBy(c => c.Barcode)
            .Select(c => new BookCopyDto(c.Id, c.BookId, c.BranchId, c.Barcode, c.Condition, c.IsAvailable, c.ShelfCode, c.AcquiredAt))
            .ToList();
    }

    public async Task<BookCopyDto> Handle(AddBookCopyCommand request, CancellationToken cancellationToken)
    {
        var book = await unitOfWork.Books.GetByIdAsync(request.BookId, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.BookId);

        var barcode = string.IsNullOrWhiteSpace(request.Barcode)
            ? $"LC-{book.Id:D4}-{Random.Shared.Next(100, 999)}"
            : request.Barcode.Trim().ToUpperInvariant();

        var copy = new BookCopy
        {
            BookId = book.Id,
            BranchId = request.BranchId ?? book.BranchId,
            Barcode = barcode,
            Condition = request.Condition,
            IsAvailable = true,
            ShelfCode = request.ShelfCode ?? book.ShelfLocation,
            AcquiredAt = DateTime.UtcNow
        };

        await unitOfWork.BookCopies.AddAsync(copy, cancellationToken);
        book.TotalCopies++;
        book.AvailableCopies++;
        unitOfWork.Books.Update(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new BookCopyDto(copy.Id, copy.BookId, copy.BranchId, copy.Barcode, copy.Condition, copy.IsAvailable, copy.ShelfCode, copy.AcquiredAt);
    }

    public async Task<BookCopyDto> Handle(UpdateBookCopyConditionCommand request, CancellationToken cancellationToken)
    {
        var copy = await unitOfWork.BookCopies.GetByIdAsync(request.CopyId, cancellationToken)
            ?? throw new NotFoundException(nameof(BookCopy), request.CopyId);

        copy.Condition = request.Condition;
        copy.IsAvailable = request.IsAvailable;
        copy.UpdatedAt = DateTime.UtcNow;
        unitOfWork.BookCopies.Update(copy);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new BookCopyDto(copy.Id, copy.BookId, copy.BranchId, copy.Barcode, copy.Condition, copy.IsAvailable, copy.ShelfCode, copy.AcquiredAt);
    }

    public async Task<string> Handle(ExportBooksCsvQuery request, CancellationToken cancellationToken)
    {
        var (books, _) = await unitOfWork.Books.SearchAsync(null, null, null, null, null, "title", 1, 1000, cancellationToken);
        var sb = new StringBuilder();
        sb.AppendLine("Id,ISBN,Title,Author,Category,Branch,ShelfLocation,PublicationYear,TotalCopies,AvailableCopies,AverageRating");

        foreach (var b in books)
        {
            var title = b.Title.Replace("\"", "\"\"");
            var author = (b.Author?.FullName ?? "").Replace("\"", "\"\"");
            var category = (b.Category?.Name ?? "").Replace("\"", "\"\"");
            var branch = (b.Branch?.Name ?? "").Replace("\"", "\"\"");
            sb.AppendLine($"{b.Id},\"{b.ISBN}\",\"{title}\",\"{author}\",\"{category}\",\"{branch}\",\"{b.ShelfLocation}\",{b.PublicationYear},{b.TotalCopies},{b.AvailableCopies},{b.AverageRating:F2}");
        }

        return sb.ToString();
    }
}
