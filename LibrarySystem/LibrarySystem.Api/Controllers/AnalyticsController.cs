using AutoMapper;
using LibrarySystem.Application.Queries.Operations;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Librarian")]
public sealed class AnalyticsController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard(CancellationToken ct)
    {
        var analytics = await sender.Send(new GetDashboardAnalyticsQuery(), ct);
        return Ok(mapper.Map<object>(analytics));
    }
}
