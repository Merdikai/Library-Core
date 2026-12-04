using LibrarySystem.Domain.Exceptions;

namespace LibrarySystem.Domain.ValueObjects;

public sealed record DateRange
{
    public DateTime Start { get; }
    public DateTime End { get; }

    public DateRange(DateTime start, DateTime end)
    {
        if (end < start)
            throw new DomainException("End date cannot precede start date.");

        Start = start;
        End = end;
    }

    public int TotalDays => (int)Math.Ceiling((End - Start).TotalDays);
    public bool Overlaps(DateRange other) => Start < other.End && other.Start < End;
    public bool Contains(DateTime date) => date >= Start && date <= End;
}
