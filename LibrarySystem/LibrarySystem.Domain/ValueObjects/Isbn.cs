using System.Text.RegularExpressions;
using LibrarySystem.Domain.Exceptions;

namespace LibrarySystem.Domain.ValueObjects;

public sealed class Isbn : IEquatable<Isbn>
{
    private static readonly Regex IsbnPattern = new(@"^(?:\d{9}[\dX]|\d{13})$", RegexOptions.Compiled);

    public string Value { get; }

    private Isbn(string value)
    {
        Value = value;
    }

    public static Isbn Create(string rawIsbn)
    {
        if (string.IsNullOrWhiteSpace(rawIsbn))
            throw new InvalidIsbnException("ISBN cannot be empty.");

        var normalized = rawIsbn.Replace("-", "").Replace(" ", "").Trim().ToUpperInvariant();
        if (!IsbnPattern.IsMatch(normalized))
            throw new InvalidIsbnException($"'{rawIsbn}' is not a valid ISBN-10 or ISBN-13 format.");

        return new Isbn(normalized);
    }

    public string Formatted => Value.Length == 13
        ? $"{Value[..3]}-{Value[3]}-{Value[4..6]}-{Value[6..12]}-{Value[12]}"
        : Value;

    public bool Equals(Isbn? other) => other is not null && Value == other.Value;
    public override bool Equals(object? obj) => obj is Isbn other && Equals(other);
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value;
}
