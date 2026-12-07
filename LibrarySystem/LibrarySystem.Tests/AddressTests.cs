using LibrarySystem.Domain.ValueObjects;

namespace LibrarySystem.Tests;

public class AddressTests
{
    [Fact]
    public void FullAddress_FormatsAllComponents()
    {
        var addr = new Address("Churchill Ave 42", "Addis Ababa", "AA", "1000");
        Assert.Contains("Churchill Ave 42", addr.FullAddress);
        Assert.Contains("Ethiopia", addr.FullAddress);
    }
}
