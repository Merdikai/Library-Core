using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Queries.Authors;

public sealed record GetAuthorsQuery(string? SearchTerm = null) : IRequest<IReadOnlyList<AuthorDto>>;
public sealed record GetAuthorByIdQuery(int Id) : IRequest<AuthorDto>;
