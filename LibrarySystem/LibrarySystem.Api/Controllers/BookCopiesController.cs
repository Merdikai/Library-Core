using AutoMapper;
using LibrarySystem.Application.Commands.Books;
using LibrarySystem.Application.Queries.Books;
using LibrarySystem.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

public sealed record AddBookCopyRequest(int? BranchId, string? Barcode, BookCondition Condition, string? ShelfCode);
public sealed record UpdateCopyConditionRequest(BookCondition Condition, bool IsAvailable);

[ApiController]
[Route("api/books/{bookId:int}/copies")]
[Authorize(Roles = "Admin,Librarian")]
public sealed class BookCopiesController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetCopies(int bookId, CancellationToken ct) =>
        Ok(mapper.Map<object>(await sender.Send(new GetBookCopiesQuery(bookId), ct)));

    [HttpPost]
    public async Task<IActionResult> AddCopy(int bookId, [FromBody] AddBookCopyRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new AddBookCopyCommand(bookId, request.BranchId, request.Barcode, request.Condition, request.ShelfCode), ct));

    [HttpPatch("{copyId:int}")]
    public async Task<IActionResult> UpdateCopy(int copyId, [FromBody] UpdateCopyConditionRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new UpdateBookCopyConditionCommand(copyId, request.Condition, request.IsAvailable), ct));
}
