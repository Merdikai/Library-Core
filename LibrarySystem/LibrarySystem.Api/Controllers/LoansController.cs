using AutoMapper;
using LibrarySystem.Api.DTOs;
using LibrarySystem.Application.Commands.Loans;
using LibrarySystem.Application.Queries.Loans;
using LibrarySystem.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace LibrarySystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class LoansController(ISender sender, IMapper mapper) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] LoanStatus? status,
        [FromQuery] int? memberId,
        [FromQuery] int? bookId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 15,
        CancellationToken ct = default) =>
        Ok(await sender.Send(new GetLoansPagedQuery(status, memberId, bookId, page, pageSize), ct));

    [HttpGet("overdue")]
    public async Task<IActionResult> GetOverdue(CancellationToken ct) =>
        Ok(await sender.Send(new GetOverdueLoansQuery(), ct));

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct) =>
        Ok(await sender.Send(new GetLoanByIdQuery(id), ct));

    [HttpPost("borrow")]
    public async Task<IActionResult> Borrow([FromBody] BorrowBookRequest request, CancellationToken ct)
    {
        var command = mapper.Map<BorrowBookCommand>(request);
        var loan = await sender.Send(command, ct);
        return CreatedAtAction(nameof(GetById), new { id = loan.Id }, loan);
    }

    [HttpPost("{id:int}/return")]
    public async Task<IActionResult> Return(int id, [FromBody] ReturnBookRequest? request, CancellationToken ct) =>
        Ok(await sender.Send(new ReturnBookCommand(id, request?.Notes), ct));

    [HttpPost("{id:int}/renew")]
    public async Task<IActionResult> Renew(int id, [FromBody] RenewLoanRequest? request, CancellationToken ct) =>
        Ok(await sender.Send(new RenewLoanCommand(id, request?.AdditionalDays ?? 7), ct));

    [HttpPost("process-overdue")]
    public async Task<IActionResult> ProcessOverdue(CancellationToken ct) =>
        Ok(await sender.Send(new ProcessOverdueLoansCommand(), ct));
}
