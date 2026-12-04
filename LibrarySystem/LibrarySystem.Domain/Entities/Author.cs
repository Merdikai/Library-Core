namespace LibrarySystem.Domain.Entities;

public class Author : BaseEntity
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? Bio { get; set; }
    public string? Nationality { get; set; }
    public DateTime? BirthDate { get; set; }
    public string? PhotoUrl { get; set; }
    public string? Website { get; set; }

    public string FullName => $"{FirstName} {LastName}".Trim();

    public ICollection<Book> Books { get; set; } = new List<Book>();
}
