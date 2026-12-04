using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Events;
using LibrarySystem.Domain.Exceptions;

namespace LibrarySystem.Domain.Aggregates;

public sealed class CirculationAggregate
{
    private const decimal DailyLateFeeRate = 1.50m;
    private const int DefaultLoanDays = 14;

    public Book Book { get; }
    public Member Member { get; }

    public CirculationAggregate(Book book, Member member)
    {
        Book = book;
        Member = member;
    }

    public Loan Borrow(int activeLoansCount, bool hasOverdueLoans, int? branchId = null, int? loanDays = null)
    {
        if (!Member.IsActive || Member.Status == MemberStatus.Suspended)
            throw new MemberSuspendedException(Member.Id);

        if (hasOverdueLoans)
            throw new DomainException("Cannot borrow while member has overdue loans.", "OVERDUE_LOANS_EXIST");

        if (activeLoansCount >= Member.MaxBooksAllowed)
            throw new MaxLoansExceededException(Member.MaxBooksAllowed);

        if (Book.AvailableCopies <= 0)
            throw new InsufficientCopiesException(Book.Title);

        Book.AvailableCopies--;
        var now = DateTime.UtcNow;
        var loan = new Loan
        {
            BookId = Book.Id,
            MemberId = Member.Id,
            BranchId = branchId ?? Book.BranchId,
            BorrowedAt = now,
            DueAt = now.AddDays(loanDays ?? DefaultLoanDays),
            Status = LoanStatus.Active
        };

        loan.AddDomainEvent(new BookBorrowedEvent(loan.Id, Book.Id, Member.Id, loan.DueAt));
        return loan;
    }

    public decimal Return(Loan loan, DateTime returnedAt)
    {
        if (loan.ReturnedAt is not null)
            throw new DomainException("Loan has already been returned.", "ALREADY_RETURNED");

        loan.ReturnedAt = returnedAt;
        loan.Status = LoanStatus.Returned;

        var lateFee = 0m;
        if (returnedAt > loan.DueAt)
        {
            var daysLate = (int)Math.Ceiling((returnedAt - loan.DueAt).TotalDays);
            lateFee = Math.Round(daysLate * DailyLateFeeRate, 2, MidpointRounding.AwayFromZero);
            loan.LateFee = lateFee;
            Member.OutstandingFines += lateFee;
            loan.AddDomainEvent(new FineAssessedEvent(Member.Id, loan.Id, lateFee));
        }

        Book.AvailableCopies = Math.Min(Book.TotalCopies, Book.AvailableCopies + 1);
        loan.AddDomainEvent(new BookReturnedEvent(loan.Id, Book.Id, Member.Id, lateFee));
        return lateFee;
    }
}
