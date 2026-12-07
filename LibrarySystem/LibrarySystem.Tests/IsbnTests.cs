using LibrarySystem.Domain.Exceptions;
using LibrarySystem.Domain.ValueObjects;

namespace LibrarySystem.Tests;

public class IsbnTests
{
    [Fact]
    public void Create_ValidIsbn13_NormalizesAndFormats()
    {
        var isbn = Isbn.Create("978-0-13-468599-1");
        Assert.Equal("9780134685991", isbn.Value);
        Assert.Equal("978-0-13-468599-1", isbn.Formatted);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("12345")]
    [InlineData("INVALID-ISBN")]
    public void Create_InvalidIsbn_ThrowsInvalidIsbnException(string raw)
    {
        Assert.Throws<InvalidIsbnException>(() => Isbn.Create(raw));
    }
}
