using LibraryCore.Models;

namespace LibraryCore.Services;

public class LibraryService
{
    // Business rule: Max 3 active loans per member
    public const int MaxActiveLoans = 3;

    // Business rule: Loan period is 14 days
    public const int LoanPeriodDays = 14;

    // Business rule: Late fee is $0.50 per day
    public const decimal LateFeePerDay = 0.50m;

    // Calculate due date
    public DateTime CalculateDueDate(DateTime borrowedAt)
        => borrowedAt.AddDays(LoanPeriodDays);

    // Calculate late fee (only if returned after due date)
    public decimal CalculateLateFee(DateTime dueAt, DateTime returnedAt)
    {
        if (returnedAt <= dueAt) return 0m;

        var daysLate = (returnedAt - dueAt).Days;
        return daysLate * LateFeePerDay;
    }

    // Check if member can borrow another book
    public bool CanBorrow(int activeLoans, bool hasOverdue)
    {
        if (hasOverdue) return false;
        return activeLoans < MaxActiveLoans;
    }

    // Check if book is available
    public bool IsBookAvailable(Book book)
        => book.AvailableCopies > 0;
}