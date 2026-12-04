using AutoMapper;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Queries.Operations;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Analytics;

public sealed class AnalyticsHandlers(IUnitOfWork unitOfWork, IMapper mapper) :
    IRequestHandler<GetDashboardAnalyticsQuery, DashboardAnalyticsDto>
{
    public async Task<DashboardAnalyticsDto> Handle(GetDashboardAnalyticsQuery request, CancellationToken cancellationToken)
    {
        var books = await unitOfWork.Books.GetAllAsync(cancellationToken);
        var members = await unitOfWork.Members.GetAllAsync(cancellationToken);
        var loans = await unitOfWork.Loans.GetAllAsync(cancellationToken);
        var categories = await unitOfWork.Categories.GetWithBookCountsAsync(cancellationToken);
        var reservations = await unitOfWork.Reservations.GetAllAsync(cancellationToken);
        var payments = await unitOfWork.FinePayments.GetAllAsync(cancellationToken);

        var activeBooks = books.Where(b => !b.IsDeleted).ToList();
        var activeLoans = loans.Where(l => l.ReturnedAt is null).ToList();
        var overdueLoans = activeLoans.Where(l => l.DueAt < DateTime.UtcNow).ToList();

        var categoryStats = categories
            .Where(c => !c.IsDeleted)
            .Select(c => new CategoryStatDto(
                c.Name,
                c.AccentColor ?? "#06B6D4",
                activeBooks.Count(b => b.CategoryId == c.Id),
                loans.Count(l => activeBooks.Any(b => b.Id == l.BookId && b.CategoryId == c.Id))))
            .OrderByDescending(c => c.BookCount)
            .ToList();

        var now = DateTime.UtcNow;
        var monthly = Enumerable.Range(0, 6)
            .Select(i => now.AddMonths(-5 + i))
            .Select(m => new MonthlyCirculationDto(
                m.ToString("MMM yyyy"),
                loans.Count(l => l.BorrowedAt.Year == m.Year && l.BorrowedAt.Month == m.Month),
                loans.Count(l => l.ReturnedAt.HasValue && l.ReturnedAt.Value.Year == m.Year && l.ReturnedAt.Value.Month == m.Month)))
            .ToList();

        var topBooks = await unitOfWork.Books.GetFeaturedAsync(6, cancellationToken);
        var (recentLoans, _) = await unitOfWork.Loans.GetPagedAsync(null, null, null, 1, 6, cancellationToken);

        return new DashboardAnalyticsDto(
            activeBooks.Count,
            activeBooks.Sum(b => b.TotalCopies),
            activeBooks.Sum(b => b.AvailableCopies),
            members.Count,
            members.Count(m => m.IsActive && m.Status == MemberStatus.Active),
            activeLoans.Count,
            overdueLoans.Count,
            reservations.Count(r => r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.ReadyForPickup),
            members.Sum(m => m.OutstandingFines),
            payments.Sum(p => p.Amount),
            categoryStats,
            monthly,
            mapper.Map<IReadOnlyList<BookDto>>(topBooks),
            mapper.Map<IReadOnlyList<LoanDto>>(recentLoans));
    }
}
