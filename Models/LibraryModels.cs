namespace LibraryCore.Models;

// Book — what is borrowed
public record Book
{
    public required string ISBN { get; init; }
    public required string Title { get; init; }
    public required string Author { get; init; }
    public required string Category { get; init; }
    public int TotalCopies { get; init; }
    public int AvailableCopies { get; init; }
}

// Member — who borrows
public record Member
{
    public required string MemberId { get; init; }
    public required string FullName { get; init; }
    public required string Email { get; init; }
    public DateTime JoinedAt { get; init; }
    public int MaxBooksAllowed { get; init; } = 3;
}

// Loan — the relationship
public record Loan
{
    public required string LoanId { get; init; }
    public required string MemberId { get; init; }
    public required string BookISBN { get; init; }
    public DateTime BorrowedAt { get; init; }
    public DateTime DueAt { get; init; }
    public DateTime? ReturnedAt { get; init; }
    public decimal LateFee { get; init; }
}