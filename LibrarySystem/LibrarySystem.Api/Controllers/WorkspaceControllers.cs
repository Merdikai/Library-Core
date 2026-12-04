using AutoMapper;
using LibrarySystem.Application.Commands.Notifications;
using LibrarySystem.Application.Queries.Members;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class NotificationsController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet("member/{memberId:int}")]
    public async Task<IActionResult> GetByMember(int memberId, CancellationToken ct) =>
        Ok(mapper.Map<object>(await sender.Send(new GetMemberNotificationsQuery(memberId), ct)));

    [HttpPost("{id:int}/read")]
    public async Task<IActionResult> MarkRead(int id, CancellationToken ct) =>
        Ok(new { marked = await sender.Send(new MarkNotificationReadCommand(id), ct) });

    [HttpPost("member/{memberId:int}/read-all")]
    public async Task<IActionResult> MarkAllRead(int memberId, CancellationToken ct) =>
        Ok(new { count = await sender.Send(new MarkAllNotificationsReadCommand(memberId), ct) });
}

[ApiController]
[Route("api/[controller]")]
public sealed class AuditLogsController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetRecent([FromQuery] int count = 40, CancellationToken ct = default) =>
        Ok(mapper.Map<object>(await sender.Send(new GetAuditLogsQuery(count), ct)));
}
