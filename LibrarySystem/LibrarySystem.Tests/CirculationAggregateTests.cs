using LibrarySystem.Domain.Aggregates;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Exceptions;

namespace LibrarySystem.Tests;

public class CirculationAggregateTests
{
    private static Book MakeBook(int available = 2, int total = 3) => new()
    {
        Id = 1,
        Title = "Clean Architecture",
        ISBN = "978-0-13-468599-1",
        TotalCopies = total,
        AvailableCopies = available
    };

    private static Member MakeMember(bool active = true, int max = 3) => new()
    {
        Id = 10,
        FullName = "Sara Tadesse",
        IsActive = active,
        Status = active ? MemberStatus.Active : MemberStatus.Suspended,
        MaxBooksAllowed = max
    };

    [Fact]
    public void Borrow_DecrementsAvailableCopiesAndCreatesLoan()
    {
        var book = MakeBook(available: 2, total: 3);
        var member = MakeMember();
        var agg = new CirculationAggregate(book, member);

        var loan = agg.Borrow(activeLoansCount: 1, hasOverdueLoans: false);

        Assert.Equal(1, book.AvailableCopies);
        Assert.Equal(LoanStatus.Active, loan.Status);
        Assert.Single(loan.DomainEvents);
    }

    [Fact]
    public void Borrow_WhenNoCopiesAvailable_ThrowsInsufficientCopies()
    {
        var agg = new CirculationAggregate(MakeBook(available: 0), MakeMember());
        Assert.Throws<InsufficientCopiesException>(() => agg.Borrow(0, false));
    }

    [Fact]
    public void Return_LateLoan_AssessesFineAndRestoresCopy()
    {
        var book = MakeBook(available: 1, total: 3);
        var member = MakeMember();
        var agg = new CirculationAggregate(book, member);
        var loan = agg.Borrow(0, false, loanDays: 14);

        var fee = agg.Return(loan, loan.DueAt.AddDays(4));

        Assert.Equal(6.00m, fee);
        Assert.Equal(6.00m, member.OutstandingFines);
        Assert.Equal(1, book.AvailableCopies);
        Assert.Equal(LoanStatus.Returned, loan.Status);
    }
}
