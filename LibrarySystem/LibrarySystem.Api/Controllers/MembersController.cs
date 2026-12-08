using AutoMapper;
using LibrarySystem.Api.DTOs;
using LibrarySystem.Application.Commands.Members;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Application.Queries.Members;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class MembersController(ISender sender, IMapper mapper, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet("me")]
    public async Task<IActionResult> GetMe(CancellationToken ct)
    {
        var memberId = currentUser.MemberId
            ?? throw new ForbiddenAccessException("No member profile is linked to this account.");
        return Ok(await sender.Send(new GetMemberByIdQuery(memberId), ct));
    }

    [HttpGet("me/eligibility")]
    public async Task<IActionResult> GetMyEligibility(CancellationToken ct)
    {
        var memberId = currentUser.MemberId
            ?? throw new ForbiddenAccessException("No member profile is linked to this account.");
        return Ok(await sender.Send(new GetMemberEligibilityQuery(memberId), ct));
    }

    [HttpGet]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search,
        [FromQuery] bool? activeOnly,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 15,
        CancellationToken ct = default) =>
        Ok(await sender.Send(new GetMembersPagedQuery(search, activeOnly, page, pageSize), ct));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        EnsureSelfOrStaff(id);
        return Ok(await sender.Send(new GetMemberByIdQuery(id), ct));
    }

    [HttpGet("{id:int}/loans")]
    public async Task<IActionResult> GetLoans(int id, CancellationToken ct)
    {
        EnsureSelfOrStaff(id);
        return Ok(await sender.Send(new GetMemberLoansQuery(id), ct));
    }

    [HttpGet("{id:int}/eligibility")]
    public async Task<IActionResult> GetEligibility(int id, CancellationToken ct)
    {
        EnsureSelfOrStaff(id);
        return Ok(await sender.Send(new GetMemberEligibilityQuery(id), ct));
    }

    [HttpGet("{id:int}/notifications")]
    public async Task<IActionResult> GetNotifications(int id, CancellationToken ct)
    {
        EnsureSelfOrStaff(id);
        return Ok(await sender.Send(new GetMemberNotificationsQuery(id), ct));
    }

    [HttpPost]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> Create([FromBody] CreateMemberRequest request, CancellationToken ct)
    {
        var command = mapper.Map<CreateMemberCommand>(request);
        var created = await sender.Send(command, ct);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateMemberRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new UpdateMemberCommand(
            id, request.FullName, request.Email, request.PhoneNumber, request.Address,
            request.Tier, request.Status, request.MaxBooksAllowed, request.PreferredBranchId), ct));

    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> ToggleStatus(int id, [FromQuery] bool isActive, CancellationToken ct) =>
        Ok(await sender.Send(new ToggleMemberStatusCommand(id, isActive), ct));

    [HttpPost("{id:int}/pay-fine")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> PayFine(int id, [FromBody] PayFineRequest request, CancellationToken ct) =>
        Ok(await sender.Send(new PayFineCommand(id, request.LoanId, request.Amount, request.Method, request.Notes), ct));

    private void EnsureSelfOrStaff(int memberId)
    {
        if (!currentUser.IsStaff && currentUser.MemberId != memberId)
            throw new ForbiddenAccessException("You can only access your own member records.");
    }
}
