using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Domain.Entities;

public class Member : BaseEntity
{
    public string MemberCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PhoneNumber { get; set; }
    public string? Address { get; set; }
    public string? AvatarUrl { get; set; }
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public DateTime? MembershipExpiresAt { get; set; }
    public MemberTier Tier { get; set; } = MemberTier.Standard;
    public MemberStatus Status { get; set; } = MemberStatus.Active;
    public int MaxBooksAllowed { get; set; } = 3;
    public decimal OutstandingFines { get; set; }
    public bool IsActive { get; set; } = true;
    public int? PreferredBranchId { get; set; }

    public LibraryBranch? PreferredBranch { get; set; }
    public ICollection<Loan> Loans { get; set; } = new List<Loan>();
    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
    public ICollection<BookReview> Reviews { get; set; } = new List<BookReview>();
    public ICollection<FinePayment> FinePayments { get; set; } = new List<FinePayment>();
    public ICollection<ReadingList> ReadingLists { get; set; } = new List<ReadingList>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
}
