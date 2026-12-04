using AutoMapper;
using LibrarySystem.Api.DTOs;
using LibrarySystem.Application.Commands.Reservations;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ReservationsController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? bookId, [FromQuery] int? memberId, CancellationToken ct) =>
        Ok(await sender.Send(new GetReservationsQuery(bookId, memberId), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReservationRequest request, CancellationToken ct)
    {
        var command = mapper.Map<CreateReservationCommand>(request);
        return Ok(await sender.Send(command, ct));
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id, CancellationToken ct) =>
        Ok(await sender.Send(new CancelReservationCommand(id), ct));

    [HttpPost("{id:int}/fulfill")]
    public async Task<IActionResult> Fulfill(int id, CancellationToken ct) =>
        Ok(await sender.Send(new FulfillReservationCommand(id), ct));
}
