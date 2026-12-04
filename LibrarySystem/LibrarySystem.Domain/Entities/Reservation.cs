using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Domain.Entities;

public class Reservation : BaseEntity
{
    public int BookId { get; set; }
    public int MemberId { get; set; }
    public int? BranchId { get; set; }
    public DateTime ReservedAt { get; set; } = DateTime.UtcNow;
    public DateTime ExpiresAt { get; set; }
    public DateTime? NotifiedAt { get; set; }
    public int QueuePosition { get; set; } = 1;
    public ReservationStatus Status { get; set; } = ReservationStatus.Pending;
    public string? Notes { get; set; }

    public Book Book { get; set; } = null!;
    public Member Member { get; set; } = null!;
    public LibraryBranch? Branch { get; set; }
}
