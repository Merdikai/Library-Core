using LibrarySystem.Domain.Exceptions;
using LibrarySystem.Domain.ValueObjects;

namespace LibrarySystem.Tests;

public class DateRangeTests
{
    [Fact]
    public void TotalDays_ReturnsCeilingDaySpan()
    {
        var start = new DateTime(2026, 10, 1, 0, 0, 0, DateTimeKind.Utc);
        var end = start.AddDays(14);
        var range = new DateRange(start, end);
        Assert.Equal(14, range.TotalDays);
        Assert.True(range.Contains(start.AddDays(7)));
    }

    [Fact]
    public void Constructor_EndBeforeStart_ThrowsDomainException()
    {
        var start = DateTime.UtcNow;
        Assert.Throws<DomainException>(() => new DateRange(start, start.AddDays(-1)));
    }
}
