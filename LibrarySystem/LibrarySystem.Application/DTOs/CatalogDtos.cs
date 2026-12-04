using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Application.DTOs;

public sealed record BookDto(
    int Id,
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
    decimal AverageRating,
    int ReviewCount,
    int TotalCopies,
    int AvailableCopies,
    int AuthorId,
    string AuthorName,
    int CategoryId,
    string CategoryName,
    string? CategoryColor,
    int? BranchId,
    string? BranchName,
    DateTime CreatedAt
);

public sealed record AuthorDto(
    int Id,
    string FirstName,
    string LastName,
    string FullName,
    string? Bio,
    string? Nationality,
    DateTime? BirthDate,
    string? PhotoUrl,
    string? Website,
    int BookCount
);

public sealed record CategoryDto(
    int Id,
    string Name,
    string Slug,
    string? Description,
    string? AccentColor,
    string? IconName,
    int BookCount
);

public sealed record BranchDto(
    int Id,
    string Name,
    string Code,
    string Address,
    string City,
    string Phone,
    string Email,
    string OpeningHours,
    int SeatingCapacity,
    bool IsMainBranch,
    bool IsActive,
    int BookCount
);
