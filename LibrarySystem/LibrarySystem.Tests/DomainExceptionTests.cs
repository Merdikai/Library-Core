using LibrarySystem.Domain.Exceptions;

namespace LibrarySystem.Tests;

public class DomainExceptionTests
{
    [Fact]
    public void InsufficientCopiesException_SetsExpectedCodeAndMessage()
    {
        var ex = new InsufficientCopiesException("Oromay");
        Assert.Equal("INSUFFICIENT_COPIES", ex.Code);
        Assert.Contains("Oromay", ex.Message);
    }

    [Fact]
    public void MaxLoansExceededException_SetsExpectedCode()
    {
        var ex = new MaxLoansExceededException(3);
        Assert.Equal("MAX_LOANS_EXCEEDED", ex.Code);
        Assert.Contains("3", ex.Message);
    }
}
