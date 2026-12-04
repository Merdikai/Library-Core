namespace LibrarySystem.Domain.Entities;

public class Loan
{
    public int Id { get; set; }
    public int MemberId { get; set; }
    public int BookId { get; set; }
    public DateTime BorrowedAt { get; set; } = DateTime.UtcNow;
    public DateTime DueAt { get; set; }
    public DateTime? ReturnedAt { get; set; }
    public decimal LateFee { get; set; }

    public Member Member { get; set; } = null!;
    public Book Book { get; set; } = null!;
}