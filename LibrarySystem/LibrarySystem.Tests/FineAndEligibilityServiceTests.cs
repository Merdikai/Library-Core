using LibrarySystem.Application.Services;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Infrastructure.Identity;

namespace LibrarySystem.Tests;

public class FineAndEligibilityServiceTests
{
    [Fact]
    public void FineCalculationService_CalculatesExactDailyFee()
    {
        var svc = new FineCalculationService();
        var due = new DateTime(2026, 10, 15, 0, 0, 0, DateTimeKind.Utc);
        Assert.Equal(0m, svc.CalculateLateFee(due, due.AddHours(-2)));
        Assert.Equal(7.50m, svc.CalculateLateFee(due, due.AddDays(5)));
    }

    [Fact]
    public void LoanEligibilityService_BlocksHighFinesAndOverdue()
    {
        var svc = new LoanEligibilityService();
        var member = new Member { IsActive = true, Status = MemberStatus.Active, MaxBooksAllowed = 3, OutstandingFines = 30m };

        var (ok, reason) = svc.CheckEligibility(member, 0, false);
        Assert.False(ok);
        Assert.Contains("threshold", reason);
    }

    [Fact]
    public void PasswordHasher_HashesAndVerifiesCorrectly()
    {
        var hasher = new PasswordHasher();
        var hash = hasher.Hash("LibraryCore@2026");

        Assert.True(hasher.Verify("LibraryCore@2026", hash));
        Assert.False(hasher.Verify("WrongPassword", hash));
    }
}
