using AutoMapper;
using LibrarySystem.Application.Commands.Notifications;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Application.Queries.Members;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class NotificationsController(ISender sender, IMapper mapper, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet("my")]
    public async Task<IActionResult> GetMine(CancellationToken ct)
    {
        var memberId = currentUser.MemberId;
        if (!memberId.HasValue) return Ok(Array.Empty<object>());
        return Ok(mapper.Map<object>(await sender.Send(new GetMemberNotificationsQuery(memberId.Value), ct)));
    }

    [HttpPost("my/read-all")]
    public async Task<IActionResult> MarkMyReadAll(CancellationToken ct)
    {
        var memberId = currentUser.MemberId;
        if (!memberId.HasValue) return Ok(new { count = 0 });
        return Ok(new { count = await sender.Send(new MarkAllNotificationsReadCommand(memberId.Value), ct) });
    }

    [HttpGet("member/{memberId:int}")]
    public async Task<IActionResult> GetByMember(int memberId, CancellationToken ct)
    {
        if (!currentUser.IsStaff && currentUser.MemberId != memberId)
            throw new ForbiddenAccessException("You can only view your own notifications.");
        return Ok(mapper.Map<object>(await sender.Send(new GetMemberNotificationsQuery(memberId), ct)));
    }

    [HttpPost("{id:int}/read")]
    public async Task<IActionResult> MarkRead(int id, CancellationToken ct) =>
        Ok(new { marked = await sender.Send(new MarkNotificationReadCommand(id), ct) });

    [HttpPost("member/{memberId:int}/read-all")]
    public async Task<IActionResult> MarkAllRead(int memberId, CancellationToken ct)
    {
        if (!currentUser.IsStaff && currentUser.MemberId != memberId)
            throw new ForbiddenAccessException("You can only clear your own notifications.");
        return Ok(new { count = await sender.Send(new MarkAllNotificationsReadCommand(memberId), ct) });
    }
}

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Librarian")]
public sealed class AuditLogsController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetRecent([FromQuery] int count = 40, CancellationToken ct = default) =>
        Ok(mapper.Map<object>(await sender.Send(new GetAuditLogsQuery(count), ct)));
}
