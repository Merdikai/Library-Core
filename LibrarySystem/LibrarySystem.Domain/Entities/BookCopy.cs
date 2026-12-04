using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Domain.Entities;

public class BookCopy : BaseEntity
{
    public int BookId { get; set; }
    public int? BranchId { get; set; }
    public string Barcode { get; set; } = string.Empty;
    public BookCondition Condition { get; set; } = BookCondition.Good;
    public bool IsAvailable { get; set; } = true;
    public string? ShelfCode { get; set; }
    public DateTime AcquiredAt { get; set; } = DateTime.UtcNow;

    public Book Book { get; set; } = null!;
    public LibraryBranch? Branch { get; set; }
}
