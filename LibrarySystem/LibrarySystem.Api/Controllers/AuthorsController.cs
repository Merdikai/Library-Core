using AutoMapper;
using LibrarySystem.Api.DTOs;
using LibrarySystem.Application.Commands.Authors;
using LibrarySystem.Application.Queries.Authors;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class AuthorsController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, CancellationToken ct) =>
        Ok(await sender.Send(new GetAuthorsQuery(search), ct));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct) =>
        Ok(await sender.Send(new GetAuthorByIdQuery(id), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAuthorRequest request, CancellationToken ct)
    {
        var command = mapper.Map<CreateAuthorCommand>(request);
        var created = await sender.Send(command, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateAuthorRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new UpdateAuthorCommand(
            id, request.FirstName, request.LastName, request.Bio, request.Nationality,
            request.BirthDate, request.PhotoUrl, request.Website), ct));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await sender.Send(new DeleteAuthorCommand(id), ct);
        return NoContent();
    }
}
