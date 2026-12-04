namespace LibrarySystem.Application.DTOs;

public sealed record ReadingListItemDto(
    int Id,
    int BookId,
    string BookTitle,
    string AuthorName,
    string BookIsbn,
    int AvailableCopies,
    string? PersonalNote
);

public sealed record ReadingListDto(
    int Id,
    int MemberId,
    string MemberName,
    string Name,
    string? Description,
    bool IsPublic,
    IReadOnlyList<ReadingListItemDto> Items,
    DateTime CreatedAt
);

public sealed record AuditLogDto(
    int Id,
    string EntityName,
    string EntityId,
    string Action,
    string PerformedBy,
    string? Details,
    DateTime CreatedAt
);
