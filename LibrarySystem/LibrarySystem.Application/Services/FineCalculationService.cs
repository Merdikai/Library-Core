namespace LibrarySystem.Application.Services;

public interface IFineCalculationService
{
    decimal CalculateLateFee(DateTime dueAt, DateTime returnedAt, decimal dailyRate = 1.50m);
    DateTime CalculateDueDate(DateTime borrowedAt, int loanDays = 14);
}

public sealed class FineCalculationService : IFineCalculationService
{
    public decimal CalculateLateFee(DateTime dueAt, DateTime returnedAt, decimal dailyRate = 1.50m)
    {
        if (returnedAt <= dueAt)
            return 0m;

        var daysLate = (int)Math.Ceiling((returnedAt - dueAt).TotalDays);
        return Math.Round(daysLate * dailyRate, 2, MidpointRounding.AwayFromZero);
    }

    public DateTime CalculateDueDate(DateTime borrowedAt, int loanDays = 14) =>
        borrowedAt.AddDays(loanDays);
}
