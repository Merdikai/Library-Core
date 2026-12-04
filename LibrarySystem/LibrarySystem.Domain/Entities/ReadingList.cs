namespace LibrarySystem.Domain.Entities;

public class ReadingList : BaseEntity
{
    public int MemberId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsPublic { get; set; } = true;

    public Member Member { get; set; } = null!;
    public ICollection<ReadingListItem> Items { get; set; } = new List<ReadingListItem>();
}

public class ReadingListItem : BaseEntity
{
    public int ReadingListId { get; set; }
    public int BookId { get; set; }
    public int SortOrder { get; set; }
    public string? PersonalNote { get; set; }

    public ReadingList ReadingList { get; set; } = null!;
    public Book Book { get; set; } = null!;
}
