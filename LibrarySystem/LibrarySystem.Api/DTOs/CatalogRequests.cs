using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Api.DTOs;

public sealed record CreateBookRequest(
    string ISBN,
    string Title,
    string? Subtitle,
    string? Description,
    string? Publisher,
    int PublicationYear,
    int PageCount,
    string Language,
    string? CoverImageUrl,
    string? ShelfLocation,
    BookFormat Format,
    bool IsFeatured,
    int AuthorId,
    int CategoryId,
    int? BranchId,
    int TotalCopies
);

public sealed record UpdateBookRequest(
    string Title,
    string? Subtitle,
    string? Description,
    string? Publisher,
    int PublicationYear,
    int PageCount,
    string Language,
    string? CoverImageUrl,
    string? ShelfLocation,
    BookFormat Format,
    bool IsFeatured,
    int AuthorId,
    int CategoryId,
    int? BranchId
);

public sealed record AdjustInventoryRequest(int DeltaCopies);

public sealed record CreateAuthorRequest(
    string FirstName,
    string LastName,
    string? Bio,
    string? Nationality,
    DateTime? BirthDate,
    string? PhotoUrl,
    string? Website
);

public sealed record CreateCategoryRequest(
    string Name,
    string? Description,
    string? AccentColor,
    string? IconName
);

public sealed record CreateBranchRequest(
    string Name,
    string Code,
    string Address,
    string City,
    string Phone,
    string Email,
    string OpeningHours,
    int SeatingCapacity,
    bool IsMainBranch
);
