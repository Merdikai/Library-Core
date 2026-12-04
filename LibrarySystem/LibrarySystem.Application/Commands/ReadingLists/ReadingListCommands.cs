using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.ReadingLists;

public sealed record CreateReadingListCommand(int MemberId, string Name, string? Description, bool IsPublic = true) : IRequest<ReadingListDto>;
public sealed record AddBookToReadingListCommand(int ReadingListId, int BookId, string? PersonalNote) : IRequest<ReadingListDto>;
public sealed record RemoveBookFromReadingListCommand(int ReadingListId, int BookId) : IRequest<ReadingListDto>;
public sealed record DeleteReadingListCommand(int ReadingListId) : IRequest<bool>;
