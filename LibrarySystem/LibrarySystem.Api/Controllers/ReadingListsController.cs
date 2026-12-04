using AutoMapper;
using LibrarySystem.Application.Commands.ReadingLists;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

public sealed record CreateReadingListRequest(int MemberId, string Name, string? Description, bool IsPublic = true);
public sealed record AddBookToListRequest(int BookId, string? PersonalNote);

[ApiController]
[Route("api/[controller]")]
public sealed class ReadingListsController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? memberId, CancellationToken ct) =>
        Ok(mapper.Map<object>(await sender.Send(new GetReadingListsQuery(memberId), ct)));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReadingListRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new CreateReadingListCommand(request.MemberId, request.Name, request.Description, request.IsPublic), ct));

    [HttpPost("{id:int}/books")]
    public async Task<IActionResult> AddBook(int id, [FromBody] AddBookToListRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new AddBookToReadingListCommand(id, request.BookId, request.PersonalNote), ct));

    [HttpDelete("{id:int}/books/{bookId:int}")]
    public async Task<IActionResult> RemoveBook(int id, int bookId, CancellationToken ct) =>
        Ok(await sender.Send(new RemoveBookFromReadingListCommand(id, bookId), ct));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await sender.Send(new DeleteReadingListCommand(id), ct);
        return NoContent();
    }
}
