using AutoMapper;
using LibrarySystem.Api.DTOs;
using LibrarySystem.Application.Commands.Books;
using LibrarySystem.Application.Commands.Reviews;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Application.Queries.Books;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class BooksController(ISender sender, IMapper mapper, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search,
        [FromQuery] int? categoryId,
        [FromQuery] int? authorId,
        [FromQuery] int? branchId,
        [FromQuery] bool? availableOnly,
        [FromQuery] string? sortBy = "title",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12,
        CancellationToken ct = default)
    {
        var result = await sender.Send(
            new GetBooksPagedQuery(search, categoryId, authorId, branchId, availableOnly, sortBy, page, pageSize), ct);
        return Ok(result);
    }

    [HttpGet("featured")]
    [AllowAnonymous]
    public async Task<IActionResult> GetFeatured([FromQuery] int count = 6, CancellationToken ct = default) =>
        Ok(await sender.Send(new GetFeaturedBooksQuery(count), ct));

    [HttpGet("export/csv")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> ExportCsv(CancellationToken ct)
    {
        var csv = await sender.Send(new ExportBooksCsvQuery(), ct);
        return File(System.Text.Encoding.UTF8.GetBytes(csv), "text/csv", $"librarycore-catalog-{DateTime.UtcNow:yyyyMMdd}.csv");
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id, CancellationToken ct) =>
        Ok(await sender.Send(new GetBookByIdQuery(id), ct));

    [HttpPost]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> Create([FromBody] CreateBookRequest request, CancellationToken ct)
    {
        var command = mapper.Map<CreateBookCommand>(request);
        var created = await sender.Send(command, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateBookRequest request, CancellationToken ct)
    {
        var command = new UpdateBookCommand(
            id, request.Title, request.Subtitle, request.Description, request.Publisher,
            request.PublicationYear, request.PageCount, request.Language, request.CoverImageUrl,
            request.ShelfLocation, request.Format, request.IsFeatured, request.AuthorId,
            request.CategoryId, request.BranchId);
        return Ok(await sender.Send(command, ct));
    }

    [HttpPatch("{id:int}/inventory")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> AdjustInventory(int id, [FromBody] AdjustInventoryRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new AdjustBookInventoryCommand(id, request.DeltaCopies), ct));

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await sender.Send(new DeleteBookCommand(id), ct);
        return NoContent();
    }

    [HttpGet("{id:int}/reviews")]
    [AllowAnonymous]
    public async Task<IActionResult> GetReviews(int id, CancellationToken ct) =>
        Ok(await sender.Send(new GetBookReviewsQuery(id), ct));

    [HttpPost("{id:int}/reviews")]
    [Authorize]
    public async Task<IActionResult> AddReview(int id, [FromBody] AddReviewRequest request, CancellationToken ct)
    {
        var memberId = currentUser.IsStaff
            ? request.MemberId
            : currentUser.MemberId ?? throw new ForbiddenAccessException("Only linked member accounts can post reviews.");

        return Ok(await sender.Send(new AddBookReviewCommand(id, memberId, request.Rating, request.Title, request.Comment), ct));
    }
}
