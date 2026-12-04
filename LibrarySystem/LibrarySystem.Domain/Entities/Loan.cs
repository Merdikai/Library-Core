using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Domain.Entities;

public class Loan : BaseEntity
{
    public int MemberId { get; set; }
    public int BookId { get; set; }
    public int? BookCopyId { get; set; }
    public int? BranchId { get; set; }
    public DateTime BorrowedAt { get; set; } = DateTime.UtcNow;
    public DateTime DueAt { get; set; }
    public DateTime? ReturnedAt { get; set; }
    public int RenewalCount { get; set; }
    public int MaxRenewals { get; set; } = 2;
    public decimal LateFee { get; set; }
    public bool IsFinePaid { get; set; }
    public LoanStatus Status { get; set; } = LoanStatus.Active;
    public string? Notes { get; set; }

    public Member Member { get; set; } = null!;
    public Book Book { get; set; } = null!;
    public BookCopy? BookCopy { get; set; }
    public LibraryBranch? Branch { get; set; }
    public ICollection<FinePayment> FinePayments { get; set; } = new List<FinePayment>();
}
