using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Exceptions;

namespace LibrarySystem.Domain.Aggregates;

public sealed class BookCatalogAggregate
{
    public Book Book { get; }

    public BookCatalogAggregate(Book book)
    {
        Book = book;
    }

    public void AdjustInventory(int deltaCopies)
    {
        var newTotal = Book.TotalCopies + deltaCopies;
        if (newTotal < 0)
            throw new DomainException("Total copies cannot be negative.", "INVALID_INVENTORY");

        var checkedOut = Book.TotalCopies - Book.AvailableCopies;
        if (newTotal < checkedOut)
            throw new DomainException("Cannot reduce total copies below currently checked out count.", "COPIES_IN_CIRCULATION");

        Book.TotalCopies = newTotal;
        Book.AvailableCopies = newTotal - checkedOut;
        Book.UpdatedAt = DateTime.UtcNow;
    }

    public void RecalculateRating(IEnumerable<BookReview> reviews)
    {
        var list = reviews.Where(r => !r.IsDeleted).ToList();
        Book.ReviewCount = list.Count;
        Book.AverageRating = list.Count == 0
            ? 0m
            : Math.Round((decimal)list.Average(r => r.Rating), 2, MidpointRounding.AwayFromZero);
    }
}
