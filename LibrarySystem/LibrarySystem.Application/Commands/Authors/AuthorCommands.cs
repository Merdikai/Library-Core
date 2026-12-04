using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.Authors;

public sealed record CreateAuthorCommand(
    string FirstName,
    string LastName,
    string? Bio,
    string? Nationality,
    DateTime? BirthDate,
    string? PhotoUrl,
    string? Website
) : IRequest<AuthorDto>;

public sealed record UpdateAuthorCommand(
    int Id,
    string FirstName,
    string LastName,
    string? Bio,
    string? Nationality,
    DateTime? BirthDate,
    string? PhotoUrl,
    string? Website
) : IRequest<AuthorDto>;

public sealed record DeleteAuthorCommand(int Id) : IRequest<bool>;
