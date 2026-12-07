using LibrarySystem.Application.Common;

namespace LibrarySystem.Tests;

public class PagedResultTests
{
    [Fact]
    public void PagedResult_ComputesTotalPagesAndNavigationFlags()
    {
        var paged = new PagedResult<string>(["a", "b"], TotalCount: 25, Page: 2, PageSize: 10);
        Assert.Equal(3, paged.TotalPages);
        Assert.True(paged.HasPreviousPage);
        Assert.True(paged.HasNextPage);
    }
}
