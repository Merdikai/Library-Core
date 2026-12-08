using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Tests;

public class EnumIntegrityTests
{
    [Fact]
    public void LoanStatus_HasExpectedValues()
    {
        Assert.Equal(1, (int)LoanStatus.Active);
        Assert.Equal(2, (int)LoanStatus.Returned);
        Assert.Equal(3, (int)LoanStatus.Overdue);
    }

    [Fact]
    public void MemberTier_HasExpectedHierarchy()
    {
        Assert.True((int)MemberTier.Faculty > (int)MemberTier.Researcher);
        Assert.True((int)MemberTier.Researcher > (int)MemberTier.Scholar);
        Assert.True((int)MemberTier.Scholar > (int)MemberTier.Standard);
    }
}
