using LibrarySystem.Application.Commands.Loans;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Application.Queries.Members;
using LibrarySystem.Application.Services;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Operations;

public sealed class RealLifeOperationsHandlers(
    IUnitOfWork unitOfWork,
    IDateTimeService dateTime,
    IFineCalculationService fineService,
    ILoanEligibilityService eligibilityService) :
    IRequestHandler<ProcessOverdueLoansCommand, OverdueScanResultDto>,
    IRequestHandler<GetMemberEligibilityQuery, LoanEligibilityDto>
{
    public async Task<OverdueScanResultDto> Handle(ProcessOverdueLoansCommand request, CancellationToken cancellationToken)
    {
        var overdueLoans = await unitOfWork.Loans.GetOverdueLoansAsync(cancellationToken);
        var newlyFlagged = 0;
        var totalAccrued = 0m;
        var now = dateTime.UtcNow;

        foreach (var loan in overdueLoans)
        {
            var tracked = await unitOfWork.Loans.GetWithDetailsAsync(loan.Id, cancellationToken);
            if (tracked is null) continue;

            var accrued = fineService.CalculateLateFee(tracked.DueAt, now);
            totalAccrued += accrued;

            if (tracked.Status != LoanStatus.Overdue)
            {
                tracked.Status = LoanStatus.Overdue;
                tracked.LateFee = accrued;
                unitOfWork.Loans.Update(tracked);
                newlyFlagged++;

                await unitOfWork.Notifications.AddAsync(new Notification
                {
                    MemberId = tracked.MemberId,
                    Title = "Overdue Volume Alert",
                    Message = $"'{tracked.Book.Title}' is past due. Current accrued fee: ${accrued:F2}.",
                    Type = NotificationType.OverdueAlert
                }, cancellationToken);
            }
        }

        await unitOfWork.AuditLogs.AddAsync(new AuditLog
        {
            EntityName = "Loan",
            EntityId = "OVERDUE_SCAN",
            Action = "SCAN",
            PerformedBy = "System",
            Details = $"Scanned {overdueLoans.Count} overdue loans; flagged {newlyFlagged} new (${totalAccrued:F2} accrued)"
        }, cancellationToken);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new OverdueScanResultDto(overdueLoans.Count, newlyFlagged, totalAccrued, now);
    }

    public async Task<LoanEligibilityDto> Handle(GetMemberEligibilityQuery request, CancellationToken cancellationToken)
    {
        var member = await unitOfWork.Members.GetWithLoansAsync(request.MemberId, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.MemberId);

        var activeLoans = await unitOfWork.Loans.GetActiveByMemberAsync(member.Id, cancellationToken);
        var hasOverdue = activeLoans.Any(l => l.DueAt < dateTime.UtcNow);
        var (eligible, reason) = eligibilityService.CheckEligibility(member, activeLoans.Count, hasOverdue);

        return new LoanEligibilityDto(
            member.Id,
            member.FullName,
            eligible,
            reason,
            activeLoans.Count,
            member.MaxBooksAllowed,
            member.OutstandingFines);
    }
}
