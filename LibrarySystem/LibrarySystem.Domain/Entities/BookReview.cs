namespace LibrarySystem.Domain.Entities;

public class BookReview : BaseEntity
{
    public int BookId { get; set; }
    public int MemberId { get; set; }
    public int Rating { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Comment { get; set; } = string.Empty;
    public bool IsVerifiedBorrower { get; set; }
    public int HelpfulCount { get; set; }

    public Book Book { get; set; } = null!;
    public Member Member { get; set; } = null!;
}
