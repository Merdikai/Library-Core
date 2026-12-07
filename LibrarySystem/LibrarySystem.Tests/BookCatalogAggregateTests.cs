using LibrarySystem.Domain.Aggregates;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Exceptions;

namespace LibrarySystem.Tests;

public class BookCatalogAggregateTests
{
    [Fact]
    public void AdjustInventory_IncreasesTotalAndAvailableCopies()
    {
        var book = new Book { Title = "Sapiens", TotalCopies = 4, AvailableCopies = 2 };
        var agg = new BookCatalogAggregate(book);

        agg.AdjustInventory(3);

        Assert.Equal(7, book.TotalCopies);
        Assert.Equal(5, book.AvailableCopies);
    }

    [Fact]
    public void AdjustInventory_BelowCheckedOutCount_ThrowsDomainException()
    {
        var book = new Book { Title = "Sapiens", TotalCopies = 4, AvailableCopies = 1 };
        var agg = new BookCatalogAggregate(book);

        Assert.Throws<DomainException>(() => agg.AdjustInventory(-2));
    }

    [Fact]
    public void RecalculateRating_ComputesAverageExcludingDeleted()
    {
        var book = new Book { Title = "Cosmos" };
        var agg = new BookCatalogAggregate(book);

        agg.RecalculateRating([
            new BookReview { Rating = 5 },
            new BookReview { Rating = 4 },
            new BookReview { Rating = 1, IsDeleted = true }
        ]);

        Assert.Equal(2, book.ReviewCount);
        Assert.Equal(4.50m, book.AverageRating);
    }
}
