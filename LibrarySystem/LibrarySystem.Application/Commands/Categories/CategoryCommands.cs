using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.Categories;

public sealed record CreateCategoryCommand(
    string Name,
    string? Description,
    string? AccentColor,
    string? IconName
) : IRequest<CategoryDto>;

public sealed record UpdateCategoryCommand(
    int Id,
    string Name,
    string? Description,
    string? AccentColor,
    string? IconName
) : IRequest<CategoryDto>;

public sealed record DeleteCategoryCommand(int Id) : IRequest<bool>;
