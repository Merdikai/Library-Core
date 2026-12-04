using LibrarySystem.Application.Commands.Notifications;
using LibrarySystem.Application.Commands.ReadingLists;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Queries.Operations;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Workspace;

public sealed class WorkspaceHandlers(IUnitOfWork unitOfWork) :
    IRequestHandler<GetReadingListsQuery, IReadOnlyList<ReadingListDto>>,
    IRequestHandler<CreateReadingListCommand, ReadingListDto>,
    IRequestHandler<AddBookToReadingListCommand, ReadingListDto>,
    IRequestHandler<RemoveBookFromReadingListCommand, ReadingListDto>,
    IRequestHandler<DeleteReadingListCommand, bool>,
    IRequestHandler<MarkNotificationReadCommand, bool>,
    IRequestHandler<MarkAllNotificationsReadCommand, int>,
    IRequestHandler<GetAuditLogsQuery, IReadOnlyList<AuditLogDto>>
{
    public async Task<IReadOnlyList<ReadingListDto>> Handle(GetReadingListsQuery request, CancellationToken cancellationToken)
    {
        var lists = await unitOfWork.ReadingLists.GetAllAsync(cancellationToken);
        var members = (await unitOfWork.Members.GetAllAsync(cancellationToken)).ToDictionary(m => m.Id);
        var books = (await unitOfWork.Books.GetAllAsync(cancellationToken)).ToDictionary(b => b.Id);
        var authors = (await unitOfWork.Authors.GetAllAsync(cancellationToken)).ToDictionary(a => a.Id);

        var filtered = request.MemberId.HasValue
            ? lists.Where(l => !l.IsDeleted && l.MemberId == request.MemberId.Value)
            : lists.Where(l => !l.IsDeleted);

        return filtered.Select(l => MapList(l, members, books, authors)).ToList();
    }

    public async Task<ReadingListDto> Handle(CreateReadingListCommand request, CancellationToken cancellationToken)
    {
        var member = await unitOfWork.Members.GetByIdAsync(request.MemberId, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.MemberId);

        var list = new ReadingList
        {
            MemberId = member.Id,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim(),
            IsPublic = request.IsPublic
        };

        await unitOfWork.ReadingLists.AddAsync(list, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new ReadingListDto(list.Id, member.Id, member.FullName, list.Name, list.Description, list.IsPublic, [], list.CreatedAt);
    }

    public async Task<ReadingListDto> Handle(AddBookToReadingListCommand request, CancellationToken cancellationToken)
    {
        var list = await unitOfWork.ReadingLists.GetByIdAsync(request.ReadingListId, cancellationToken)
            ?? throw new NotFoundException(nameof(ReadingList), request.ReadingListId);

        var book = await unitOfWork.Books.GetWithDetailsAsync(request.BookId, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.BookId);

        if (!list.Items.Any(i => i.BookId == book.Id))
        {
            list.Items.Add(new ReadingListItem
            {
                ReadingListId = list.Id,
                BookId = book.Id,
                SortOrder = list.Items.Count + 1,
                PersonalNote = request.PersonalNote?.Trim()
            });
            unitOfWork.ReadingLists.Update(list);
            await unitOfWork.SaveChangesAsync(cancellationToken);
        }

        var all = await Handle(new GetReadingListsQuery(list.MemberId), cancellationToken);
        return all.First(x => x.Id == list.Id);
    }

    public async Task<ReadingListDto> Handle(RemoveBookFromReadingListCommand request, CancellationToken cancellationToken)
    {
        var list = await unitOfWork.ReadingLists.GetByIdAsync(request.ReadingListId, cancellationToken)
            ?? throw new NotFoundException(nameof(ReadingList), request.ReadingListId);

        var item = list.Items.FirstOrDefault(i => i.BookId == request.BookId);
        if (item is not null)
        {
            list.Items.Remove(item);
            unitOfWork.ReadingLists.Update(list);
            await unitOfWork.SaveChangesAsync(cancellationToken);
        }

        var all = await Handle(new GetReadingListsQuery(list.MemberId), cancellationToken);
        return all.First(x => x.Id == list.Id);
    }

    public async Task<bool> Handle(DeleteReadingListCommand request, CancellationToken cancellationToken)
    {
        var list = await unitOfWork.ReadingLists.GetByIdAsync(request.ReadingListId, cancellationToken)
            ?? throw new NotFoundException(nameof(ReadingList), request.ReadingListId);

        list.IsDeleted = true;
        unitOfWork.ReadingLists.Update(list);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> Handle(MarkNotificationReadCommand request, CancellationToken cancellationToken)
    {
        var notification = await unitOfWork.Notifications.GetByIdAsync(request.NotificationId, cancellationToken)
            ?? throw new NotFoundException(nameof(Notification), request.NotificationId);

        notification.IsRead = true;
        notification.ReadAt = DateTime.UtcNow;
        unitOfWork.Notifications.Update(notification);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<int> Handle(MarkAllNotificationsReadCommand request, CancellationToken cancellationToken)
    {
        var unread = await unitOfWork.Notifications.GetUnreadByMemberAsync(request.MemberId, cancellationToken);
        foreach (var n in unread)
        {
            n.IsRead = true;
            n.ReadAt = DateTime.UtcNow;
            unitOfWork.Notifications.Update(n);
        }
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return unread.Count;
    }

    public async Task<IReadOnlyList<AuditLogDto>> Handle(GetAuditLogsQuery request, CancellationToken cancellationToken)
    {
        var logs = await unitOfWork.AuditLogs.GetAllAsync(cancellationToken);
        return logs
            .OrderByDescending(l => l.CreatedAt)
            .Take(request.Count)
            .Select(l => new AuditLogDto(l.Id, l.EntityName, l.EntityId, l.Action, l.PerformedBy, l.Details, l.CreatedAt))
            .ToList();
    }

    private static ReadingListDto MapList(
        ReadingList list,
        Dictionary<int, Member> members,
        Dictionary<int, Book> books,
        Dictionary<int, Author> authors)
    {
        var memberName = members.TryGetValue(list.MemberId, out var m) ? m.FullName : "Member";
        var items = list.Items.Select(i =>
        {
            books.TryGetValue(i.BookId, out var b);
            var authorName = b is not null && authors.TryGetValue(b.AuthorId, out var a) ? a.FullName : "";
            return new ReadingListItemDto(i.Id, i.BookId, b?.Title ?? "Unknown", authorName, b?.ISBN ?? "", b?.AvailableCopies ?? 0, i.PersonalNote);
        }).ToList();

        return new ReadingListDto(list.Id, list.MemberId, memberName, list.Name, list.Description, list.IsPublic, items, list.CreatedAt);
    }
}
