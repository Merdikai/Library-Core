using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Queries.Categories;

public sealed record GetCategoriesQuery() : IRequest<IReadOnlyList<CategoryDto>>;
public sealed record GetCategoryByIdQuery(int Id) : IRequest<CategoryDto>;
