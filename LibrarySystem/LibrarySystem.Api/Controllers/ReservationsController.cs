using AutoMapper;
using LibrarySystem.Api.DTOs;
using LibrarySystem.Application.Commands.Reservations;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class ReservationsController(ISender sender, IMapper mapper, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet("my")]
    public async Task<IActionResult> GetMine(CancellationToken ct)
    {
        var memberId = currentUser.MemberId
            ?? throw new ForbiddenAccessException("No member profile is linked to this account.");
        return Ok(await sender.Send(new GetReservationsQuery(null, memberId), ct));
    }

    [HttpGet]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> GetAll([FromQuery] int? bookId, [FromQuery] int? memberId, CancellationToken ct) =>
        Ok(await sender.Send(new GetReservationsQuery(bookId, memberId), ct));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReservationRequest request, CancellationToken ct)
    {
        var memberId = currentUser.IsStaff
            ? request.MemberId
            : currentUser.MemberId ?? throw new ForbiddenAccessException("Only linked member accounts can place reservations.");

        var command = mapper.Map<CreateReservationCommand>(request) with { MemberId = memberId };
        return Ok(await sender.Send(command, ct));
    }

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id, CancellationToken ct)
    {
        if (!currentUser.IsStaff)
        {
            var mine = await sender.Send(new GetReservationsQuery(null, currentUser.MemberId), ct);
            if (!mine.Any(r => r.Id == id))
                throw new ForbiddenAccessException("You can only cancel your own reservations.");
        }
        return Ok(await sender.Send(new CancelReservationCommand(id), ct));
    }

    [HttpPost("{id:int}/fulfill")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> Fulfill(int id, CancellationToken ct) =>
        Ok(await sender.Send(new FulfillReservationCommand(id), ct));
}
