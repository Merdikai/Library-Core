namespace LibrarySystem.Domain.Events;

public abstract class DomainEvent
{
    public Guid EventId { get; } = Guid.NewGuid();
    public DateTime OccurredOnUtc { get; } = DateTime.UtcNow;
}

public sealed class BookBorrowedEvent(int loanId, int bookId, int memberId, DateTime dueAt) : DomainEvent
{
    public int LoanId { get; } = loanId;
    public int BookId { get; } = bookId;
    public int MemberId { get; } = memberId;
    public DateTime DueAt { get; } = dueAt;
}

public sealed class BookReturnedEvent(int loanId, int bookId, int memberId, decimal lateFee) : DomainEvent
{
    public int LoanId { get; } = loanId;
    public int BookId { get; } = bookId;
    public int MemberId { get; } = memberId;
    public decimal LateFee { get; } = lateFee;
}

public sealed class ReservationFulfilledEvent(int reservationId, int bookId, int memberId) : DomainEvent
{
    public int ReservationId { get; } = reservationId;
    public int BookId { get; } = bookId;
    public int MemberId { get; } = memberId;
}

public sealed class FineAssessedEvent(int memberId, int loanId, decimal amount) : DomainEvent
{
    public int MemberId { get; } = memberId;
    public int LoanId { get; } = loanId;
    public decimal Amount { get; } = amount;
}
