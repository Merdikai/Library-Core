using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Domain.Entities;

public class Book : BaseEntity
{
    public string ISBN { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Subtitle { get; set; }
    public string? Description { get; set; }
    public string? Publisher { get; set; }
    public int PublicationYear { get; set; }
    public int PageCount { get; set; }
    public string Language { get; set; } = "English";
    public string? CoverImageUrl { get; set; }
    public string? ShelfLocation { get; set; }
    public BookFormat Format { get; set; } = BookFormat.Hardcover;
    public bool IsFeatured { get; set; }
    public decimal AverageRating { get; set; }
    public int ReviewCount { get; set; }

    public int AuthorId { get; set; }
    public int CategoryId { get; set; }
    public int? BranchId { get; set; }

    public int TotalCopies { get; set; }
    public int AvailableCopies { get; set; }

    public Author Author { get; set; } = null!;
    public Category Category { get; set; } = null!;
    public LibraryBranch? Branch { get; set; }
    public ICollection<BookCopy> Copies { get; set; } = new List<BookCopy>();
    public ICollection<Loan> Loans { get; set; } = new List<Loan>();
    public ICollection<Reservation> Reservations { get; set; } = new List<Reservation>();
    public ICollection<BookReview> Reviews { get; set; } = new List<BookReview>();
}
