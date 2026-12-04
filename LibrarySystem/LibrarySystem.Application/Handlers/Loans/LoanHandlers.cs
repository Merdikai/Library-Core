using AutoMapper;
using LibrarySystem.Application.Commands.Loans;
using LibrarySystem.Application.Common;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Application.Queries.Loans;
using LibrarySystem.Domain.Aggregates;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Exceptions;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Loans;

public sealed class LoanHandlers(IUnitOfWork unitOfWork, IMapper mapper, IDateTimeService dateTime) :
    IRequestHandler<GetLoansPagedQuery, PagedResult<LoanDto>>,
    IRequestHandler<GetOverdueLoansQuery, IReadOnlyList<LoanDto>>,
    IRequestHandler<GetLoanByIdQuery, LoanDto>,
    IRequestHandler<BorrowBookCommand, LoanDto>,
    IRequestHandler<ReturnBookCommand, LoanDto>,
    IRequestHandler<RenewLoanCommand, LoanDto>
{
    public async Task<PagedResult<LoanDto>> Handle(GetLoansPagedQuery request, CancellationToken cancellationToken)
    {
        var (items, total) = await unitOfWork.Loans.GetPagedAsync(
            request.Status,
            request.MemberId,
            request.BookId,
            request.Page,
            request.PageSize,
            cancellationToken);

        return new PagedResult<LoanDto>(
            mapper.Map<IReadOnlyList<LoanDto>>(items),
            total,
            request.Page,
            request.PageSize);
    }

    public async Task<IReadOnlyList<LoanDto>> Handle(GetOverdueLoansQuery request, CancellationToken cancellationToken)
    {
        var loans = await unitOfWork.Loans.GetOverdueLoansAsync(cancellationToken);
        return mapper.Map<IReadOnlyList<LoanDto>>(loans);
    }

    public async Task<LoanDto> Handle(GetLoanByIdQuery request, CancellationToken cancellationToken)
    {
        var loan = await unitOfWork.Loans.GetWithDetailsAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Loan), request.Id);
        return mapper.Map<LoanDto>(loan);
    }

    public async Task<LoanDto> Handle(BorrowBookCommand request, CancellationToken cancellationToken)
    {
        var member = await unitOfWork.Members.GetWithLoansAsync(request.MemberId, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.MemberId);

        var book = await unitOfWork.Books.GetWithDetailsAsync(request.BookId, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.BookId);

        var activeLoans = await unitOfWork.Loans.GetActiveByMemberAsync(member.Id, cancellationToken);
        var hasOverdue = activeLoans.Any(l => l.DueAt < dateTime.UtcNow);

        var aggregate = new CirculationAggregate(book, member);
        var loan = aggregate.Borrow(activeLoans.Count, hasOverdue, request.BranchId, request.LoanDays);
        loan.Notes = request.Notes;

        await unitOfWork.Loans.AddAsync(loan, cancellationToken);
        unitOfWork.Books.Update(book);

        await unitOfWork.Notifications.AddAsync(new Notification
        {
            MemberId = member.Id,
            Title = "Book Checked Out",
            Message = $"You borrowed '{book.Title}'. Due back on {loan.DueAt:MMM dd, yyyy}.",
            Type = NotificationType.DueSoon
        }, cancellationToken);

        await unitOfWork.AuditLogs.AddAsync(new AuditLog
        {
            EntityName = nameof(Loan),
            EntityId = $"{book.Id}:{member.Id}",
            Action = "BORROW",
            PerformedBy = member.FullName,
            Details = $"Checked out '{book.Title}' (Due {loan.DueAt:yyyy-MM-dd})"
        }, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);

        var created = await unitOfWork.Loans.GetWithDetailsAsync(loan.Id, cancellationToken);
        return mapper.Map<LoanDto>(created);
    }

    public async Task<LoanDto> Handle(ReturnBookCommand request, CancellationToken cancellationToken)
    {
        var loan = await unitOfWork.Loans.GetWithDetailsAsync(request.LoanId, cancellationToken)
            ?? throw new NotFoundException(nameof(Loan), request.LoanId);

        var aggregate = new CirculationAggregate(loan.Book, loan.Member);
        var lateFee = aggregate.Return(loan, dateTime.UtcNow);
        if (!string.IsNullOrWhiteSpace(request.Notes))
            loan.Notes = request.Notes;

        unitOfWork.Loans.Update(loan);
        unitOfWork.Books.Update(loan.Book);
        unitOfWork.Members.Update(loan.Member);

        if (lateFee > 0)
        {
            await unitOfWork.Notifications.AddAsync(new Notification
            {
                MemberId = loan.MemberId,
                Title = "Late Fee Assessed",
                Message = $"A late fee of ${lateFee:F2} was assessed for '{loan.Book.Title}'.",
                Type = NotificationType.FineAssessed
            }, cancellationToken);
        }

        await unitOfWork.AuditLogs.AddAsync(new AuditLog
        {
            EntityName = nameof(Loan),
            EntityId = loan.Id.ToString(),
            Action = "RETURN",
            PerformedBy = loan.Member.FullName,
            Details = $"Returned '{loan.Book.Title}' (Late fee: ${lateFee:F2})"
        }, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<LoanDto>(loan);
    }

    public async Task<LoanDto> Handle(RenewLoanCommand request, CancellationToken cancellationToken)
    {
        var loan = await unitOfWork.Loans.GetWithDetailsAsync(request.LoanId, cancellationToken)
            ?? throw new NotFoundException(nameof(Loan), request.LoanId);

        if (loan.ReturnedAt is not null)
            throw new DomainException("Cannot renew a loan that has already been returned.");

        if (loan.RenewalCount >= loan.MaxRenewals)
            throw new DomainException($"Maximum renewal limit ({loan.MaxRenewals}) reached for this loan.");

        loan.DueAt = loan.DueAt.AddDays(request.AdditionalDays);
        loan.RenewalCount++;
        loan.Status = LoanStatus.Renewed;
        loan.UpdatedAt = dateTime.UtcNow;

        unitOfWork.Loans.Update(loan);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<LoanDto>(loan);
    }
}
