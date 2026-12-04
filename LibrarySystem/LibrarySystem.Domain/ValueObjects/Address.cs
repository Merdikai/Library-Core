namespace LibrarySystem.Domain.ValueObjects;

public sealed record Address(
    string Street,
    string City,
    string StateOrRegion,
    string PostalCode,
    string Country = "Ethiopia"
)
{
    public string FullAddress => $"{Street}, {City}, {StateOrRegion} {PostalCode}, {Country}".Trim();
}
