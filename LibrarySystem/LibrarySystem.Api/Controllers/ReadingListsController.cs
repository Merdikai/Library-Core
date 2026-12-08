using AutoMapper;
using LibrarySystem.Application.Commands.ReadingLists;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

public sealed record CreateReadingListRequest(int MemberId, string Name, string? Description, bool IsPublic = true);
public sealed record AddBookToListRequest(int BookId, string? PersonalNote);

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class ReadingListsController(ISender sender, IMapper mapper, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? memberId, CancellationToken ct)
    {
        var lists = await sender.Send(new GetReadingListsQuery(currentUser.IsStaff ? memberId : null), ct);
        if (!currentUser.IsStaff)
            lists = lists.Where(l => l.IsPublic || l.MemberId == currentUser.MemberId).ToList();

        return Ok(mapper.Map<object>(lists));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReadingListRequest request, CancellationToken ct)
    {
        var memberId = currentUser.IsStaff
            ? request.MemberId
            : currentUser.MemberId ?? throw new ForbiddenAccessException("Only linked member accounts can create reading lists.");

        return Ok(await sender.Send(new CreateReadingListCommand(memberId, request.Name, request.Description, request.IsPublic), ct));
    }

    [HttpPost("{id:int}/books")]
    public async Task<IActionResult> AddBook(int id, [FromBody] AddBookToListRequest request, CancellationToken ct)
    {
        await EnsureListOwnership(id, ct);
        return Ok(await sender.Send(new AddBookToReadingListCommand(id, request.BookId, request.PersonalNote), ct));
    }

    [HttpDelete("{id:int}/books/{bookId:int}")]
    public async Task<IActionResult> RemoveBook(int id, int bookId, CancellationToken ct)
    {
        await EnsureListOwnership(id, ct);
        return Ok(await sender.Send(new RemoveBookFromReadingListCommand(id, bookId), ct));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await EnsureListOwnership(id, ct);
        await sender.Send(new DeleteReadingListCommand(id), ct);
        return NoContent();
    }

    private async Task EnsureListOwnership(int listId, CancellationToken ct)
    {
        if (currentUser.IsStaff) return;
        var all = await sender.Send(new GetReadingListsQuery(currentUser.MemberId), ct);
        if (!all.Any(l => l.Id == listId))
            throw new ForbiddenAccessException("You can only modify your own reading lists.");
    }
}
