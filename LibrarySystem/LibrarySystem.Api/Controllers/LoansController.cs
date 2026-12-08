using AutoMapper;
using LibrarySystem.Api.DTOs;
using LibrarySystem.Application.Commands.Loans;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Application.Queries.Loans;
using LibrarySystem.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class LoansController(ISender sender, IMapper mapper, ICurrentUserService currentUser) : ControllerBase
{
    [HttpGet("my")]
    public async Task<IActionResult> GetMyLoans([FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var memberId = currentUser.MemberId
            ?? throw new ForbiddenAccessException("No member profile is linked to this account.");
        return Ok(await sender.Send(new GetLoansPagedQuery(null, memberId, null, page, pageSize), ct));
    }

    [HttpGet]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> GetAll(
        [FromQuery] LoanStatus? status,
        [FromQuery] int? memberId,
        [FromQuery] int? bookId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 15,
        CancellationToken ct = default) =>
        Ok(await sender.Send(new GetLoansPagedQuery(status, memberId, bookId, page, pageSize), ct));

    [HttpGet("overdue")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> GetOverdue(CancellationToken ct) =>
        Ok(await sender.Send(new GetOverdueLoansQuery(), ct));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var loan = await sender.Send(new GetLoanByIdQuery(id), ct);
        if (!currentUser.IsStaff && currentUser.MemberId != loan.MemberId)
            throw new ForbiddenAccessException("You can only view your own loans.");
        return Ok(loan);
    }

    [HttpPost("borrow")]
    public async Task<IActionResult> Borrow([FromBody] BorrowBookRequest request, CancellationToken ct)
    {
        var memberId = currentUser.IsStaff
            ? request.MemberId
            : currentUser.MemberId ?? throw new ForbiddenAccessException("Only linked member accounts can borrow volumes.");

        var command = mapper.Map<BorrowBookCommand>(request) with { MemberId = memberId };
        var loan = await sender.Send(command, ct);
        return CreatedAtAction(nameof(GetById), new { id = loan.Id }, loan);
    }

    [HttpPost("{id:int}/return")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> Return(int id, [FromBody] ReturnBookRequest? request, CancellationToken ct) =>
        Ok(await sender.Send(new ReturnBookCommand(id, request?.Notes), ct));

    [HttpPost("{id:int}/renew")]
    public async Task<IActionResult> Renew(int id, [FromBody] RenewLoanRequest? request, CancellationToken ct)
    {
        if (!currentUser.IsStaff)
        {
            var existing = await sender.Send(new GetLoanByIdQuery(id), ct);
            if (existing.MemberId != currentUser.MemberId)
                throw new ForbiddenAccessException("You can only renew your own loans.");
        }
        return Ok(await sender.Send(new RenewLoanCommand(id, request?.AdditionalDays ?? 7), ct));
    }

    [HttpPost("process-overdue")]
    [Authorize(Roles = "Admin,Librarian")]
    public async Task<IActionResult> ProcessOverdue(CancellationToken ct) =>
        Ok(await sender.Send(new ProcessOverdueLoansCommand(), ct));
}
