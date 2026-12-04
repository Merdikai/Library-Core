using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Domain.Entities;

public class Notification : BaseEntity
{
    public int MemberId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; } = NotificationType.SystemAnnouncement;
    public bool IsRead { get; set; }
    public DateTime? ReadAt { get; set; }

    public Member Member { get; set; } = null!;
}
