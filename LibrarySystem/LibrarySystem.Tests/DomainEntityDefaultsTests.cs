using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Tests;

public class DomainEntityDefaultsTests
{
    [Fact]
    public void BookCopy_DefaultsToAvailableAndGoodCondition()
    {
        var copy = new BookCopy { Barcode = "LC-0001-01" };
        Assert.True(copy.IsAvailable);
        Assert.Equal(BookCondition.Good, copy.Condition);
    }

    [Fact]
    public void Notification_DefaultsToUnread()
    {
        var n = new Notification { Title = "Due Soon", Message = "Return tomorrow" };
        Assert.False(n.IsRead);
        Assert.Null(n.ReadAt);
    }
}
