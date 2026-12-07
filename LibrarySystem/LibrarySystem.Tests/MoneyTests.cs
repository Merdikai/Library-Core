using LibrarySystem.Domain.Exceptions;
using LibrarySystem.Domain.ValueObjects;

namespace LibrarySystem.Tests;

public class MoneyTests
{
    [Fact]
    public void Add_SameCurrency_SumsAmounts()
    {
        var a = new Money(4.50m, "USD");
        var b = new Money(3.00m, "usd");
        var sum = a.Add(b);
        Assert.Equal(7.50m, sum.Amount);
        Assert.Equal("USD", sum.Currency);
    }

    [Fact]
    public void Add_DifferentCurrency_ThrowsDomainException()
    {
        var usd = new Money(5m, "USD");
        var etb = new Money(100m, "ETB");
        Assert.Throws<DomainException>(() => usd.Add(etb));
    }

    [Fact]
    public void Constructor_NegativeAmount_ThrowsDomainException()
    {
        Assert.Throws<DomainException>(() => new Money(-1m));
    }
}
