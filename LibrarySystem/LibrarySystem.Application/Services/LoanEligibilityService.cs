using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Application.Services;

public interface ILoanEligibilityService
{
    (bool Eligible, string? Reason) CheckEligibility(Member member, int activeLoansCount, bool hasOverdueLoans);
}

public sealed class LoanEligibilityService : ILoanEligibilityService
{
    public (bool Eligible, string? Reason) CheckEligibility(Member member, int activeLoansCount, bool hasOverdueLoans)
    {
        if (!member.IsActive || member.Status != MemberStatus.Active)
            return (false, "Membership is not active.");

        if (hasOverdueLoans)
            return (false, "Member has overdue books that must be returned first.");

        if (member.OutstandingFines > 25.00m)
            return (false, $"Outstanding fines (${member.OutstandingFines:F2}) exceed the $25.00 threshold.");

        if (activeLoansCount >= member.MaxBooksAllowed)
            return (false, $"Member has reached the maximum of {member.MaxBooksAllowed} active loans.");

        return (true, null);
    }
}
