using AutoMapper;
using LibrarySystem.Application.Commands.Authors;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Queries.Authors;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Authors;

public sealed class AuthorHandlers(IUnitOfWork unitOfWork, IMapper mapper) :
    IRequestHandler<GetAuthorsQuery, IReadOnlyList<AuthorDto>>,
    IRequestHandler<GetAuthorByIdQuery, AuthorDto>,
    IRequestHandler<CreateAuthorCommand, AuthorDto>,
    IRequestHandler<UpdateAuthorCommand, AuthorDto>,
    IRequestHandler<DeleteAuthorCommand, bool>
{
    public async Task<IReadOnlyList<AuthorDto>> Handle(GetAuthorsQuery request, CancellationToken cancellationToken)
    {
        var authors = string.IsNullOrWhiteSpace(request.SearchTerm)
            ? await unitOfWork.Authors.GetAllAsync(cancellationToken)
            : await unitOfWork.Authors.SearchByNameAsync(request.SearchTerm, cancellationToken);

        return mapper.Map<IReadOnlyList<AuthorDto>>(authors);
    }

    public async Task<AuthorDto> Handle(GetAuthorByIdQuery request, CancellationToken cancellationToken)
    {
        var author = await unitOfWork.Authors.GetWithBooksAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Author), request.Id);

        return mapper.Map<AuthorDto>(author);
    }

    public async Task<AuthorDto> Handle(CreateAuthorCommand request, CancellationToken cancellationToken)
    {
        var author = new Author
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Bio = request.Bio?.Trim(),
            Nationality = request.Nationality?.Trim(),
            BirthDate = request.BirthDate,
            PhotoUrl = request.PhotoUrl,
            Website = request.Website
        };

        await unitOfWork.Authors.AddAsync(author, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<AuthorDto>(author);
    }

    public async Task<AuthorDto> Handle(UpdateAuthorCommand request, CancellationToken cancellationToken)
    {
        var author = await unitOfWork.Authors.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Author), request.Id);

        author.FirstName = request.FirstName.Trim();
        author.LastName = request.LastName.Trim();
        author.Bio = request.Bio?.Trim();
        author.Nationality = request.Nationality?.Trim();
        author.BirthDate = request.BirthDate;
        author.PhotoUrl = request.PhotoUrl;
        author.Website = request.Website;
        author.UpdatedAt = DateTime.UtcNow;

        unitOfWork.Authors.Update(author);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<AuthorDto>(author);
    }

    public async Task<bool> Handle(DeleteAuthorCommand request, CancellationToken cancellationToken)
    {
        var author = await unitOfWork.Authors.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Author), request.Id);

        author.IsDeleted = true;
        author.UpdatedAt = DateTime.UtcNow;
        unitOfWork.Authors.Update(author);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }
}
