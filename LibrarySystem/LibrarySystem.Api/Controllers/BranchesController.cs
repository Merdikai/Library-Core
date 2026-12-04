using AutoMapper;
using LibrarySystem.Api.DTOs;
using LibrarySystem.Application.Commands.Branches;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class BranchesController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct) =>
        Ok(await sender.Send(new GetBranchesQuery(), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBranchRequest request, CancellationToken ct)
    {
        var command = mapper.Map<CreateBranchCommand>(request);
        return Ok(await sender.Send(command, ct));
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateBranchRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new UpdateBranchCommand(
            id, request.Name, request.Address, request.City, request.Phone,
            request.Email, request.OpeningHours, request.SeatingCapacity, true), ct));
}
