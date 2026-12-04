using AutoMapper;
using LibrarySystem.Application.Commands.Books;
using LibrarySystem.Application.Common;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Queries.Books;
using LibrarySystem.Domain.Aggregates;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using LibrarySystem.Domain.ValueObjects;
using MediatR;

namespace LibrarySystem.Application.Handlers.Books;

public sealed class BookHandlers(IUnitOfWork unitOfWork, IMapper mapper) :
    IRequestHandler<GetBooksPagedQuery, PagedResult<BookDto>>,
    IRequestHandler<GetBookByIdQuery, BookDto>,
    IRequestHandler<GetFeaturedBooksQuery, IReadOnlyList<BookDto>>,
    IRequestHandler<CreateBookCommand, BookDto>,
    IRequestHandler<UpdateBookCommand, BookDto>,
    IRequestHandler<DeleteBookCommand, bool>,
    IRequestHandler<AdjustBookInventoryCommand, BookDto>
{
    public async Task<PagedResult<BookDto>> Handle(GetBooksPagedQuery request, CancellationToken cancellationToken)
    {
        var (items, total) = await unitOfWork.Books.SearchAsync(
            request.SearchTerm,
            request.CategoryId,
            request.AuthorId,
            request.BranchId,
            request.AvailableOnly,
            request.SortBy,
            request.Page,
            request.PageSize,
            cancellationToken);

        return new PagedResult<BookDto>(
            mapper.Map<IReadOnlyList<BookDto>>(items),
            total,
            request.Page,
            request.PageSize);
    }

    public async Task<BookDto> Handle(GetBookByIdQuery request, CancellationToken cancellationToken)
    {
        var book = await unitOfWork.Books.GetWithDetailsAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.Id);

        return mapper.Map<BookDto>(book);
    }

    public async Task<IReadOnlyList<BookDto>> Handle(GetFeaturedBooksQuery request, CancellationToken cancellationToken)
    {
        var books = await unitOfWork.Books.GetFeaturedAsync(request.Count, cancellationToken);
        return mapper.Map<IReadOnlyList<BookDto>>(books);
    }

    public async Task<BookDto> Handle(CreateBookCommand request, CancellationToken cancellationToken)
    {
        var isbn = Isbn.Create(request.ISBN);
        var existing = await unitOfWork.Books.GetByIsbnAsync(isbn.Formatted, cancellationToken);
        if (existing is not null)
            throw new ConflictException($"A book with ISBN '{isbn.Formatted}' already exists.");

        _ = await unitOfWork.Authors.GetByIdAsync(request.AuthorId, cancellationToken)
            ?? throw new NotFoundException(nameof(Author), request.AuthorId);

        _ = await unitOfWork.Categories.GetByIdAsync(request.CategoryId, cancellationToken)
            ?? throw new NotFoundException(nameof(Category), request.CategoryId);

        var book = new Book
        {
            ISBN = isbn.Formatted,
            Title = request.Title.Trim(),
            Subtitle = request.Subtitle?.Trim(),
            Description = request.Description?.Trim(),
            Publisher = request.Publisher?.Trim(),
            PublicationYear = request.PublicationYear,
            PageCount = request.PageCount,
            Language = request.Language,
            CoverImageUrl = request.CoverImageUrl,
            ShelfLocation = request.ShelfLocation,
            Format = request.Format,
            IsFeatured = request.IsFeatured,
            AuthorId = request.AuthorId,
            CategoryId = request.CategoryId,
            BranchId = request.BranchId,
            TotalCopies = request.TotalCopies,
            AvailableCopies = request.TotalCopies
        };

        await unitOfWork.Books.AddAsync(book, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var created = await unitOfWork.Books.GetWithDetailsAsync(book.Id, cancellationToken);
        return mapper.Map<BookDto>(created);
    }

    public async Task<BookDto> Handle(UpdateBookCommand request, CancellationToken cancellationToken)
    {
        var book = await unitOfWork.Books.GetWithDetailsAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.Id);

        book.Title = request.Title.Trim();
        book.Subtitle = request.Subtitle?.Trim();
        book.Description = request.Description?.Trim();
        book.Publisher = request.Publisher?.Trim();
        book.PublicationYear = request.PublicationYear;
        book.PageCount = request.PageCount;
        book.Language = request.Language;
        book.CoverImageUrl = request.CoverImageUrl;
        book.ShelfLocation = request.ShelfLocation;
        book.Format = request.Format;
        book.IsFeatured = request.IsFeatured;
        book.AuthorId = request.AuthorId;
        book.CategoryId = request.CategoryId;
        book.BranchId = request.BranchId;
        book.UpdatedAt = DateTime.UtcNow;

        unitOfWork.Books.Update(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var updated = await unitOfWork.Books.GetWithDetailsAsync(book.Id, cancellationToken);
        return mapper.Map<BookDto>(updated);
    }

    public async Task<bool> Handle(DeleteBookCommand request, CancellationToken cancellationToken)
    {
        var book = await unitOfWork.Books.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.Id);

        book.IsDeleted = true;
        book.UpdatedAt = DateTime.UtcNow;
        unitOfWork.Books.Update(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<BookDto> Handle(AdjustBookInventoryCommand request, CancellationToken cancellationToken)
    {
        var book = await unitOfWork.Books.GetWithDetailsAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.Id);

        var aggregate = new BookCatalogAggregate(book);
        aggregate.AdjustInventory(request.DeltaCopies);

        unitOfWork.Books.Update(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<BookDto>(book);
    }
}
