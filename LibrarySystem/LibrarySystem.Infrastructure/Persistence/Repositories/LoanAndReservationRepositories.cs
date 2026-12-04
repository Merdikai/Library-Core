using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LibrarySystem.Infrastructure.Persistence.Repositories;

public sealed class LoanRepository(LibraryDbContext context) : GenericRepository<Loan>(context), ILoanRepository
{
    public async Task<Loan?> GetWithDetailsAsync(int id, CancellationToken cancellationToken = default) =>
        await DbSet
            .Include(l => l.Member)
            .Include(l => l.Book)
            .Include(l => l.Branch)
            .FirstOrDefaultAsync(l => l.Id == id, cancellationToken);

    public async Task<IReadOnlyList<Loan>> GetActiveByMemberAsync(int memberId, CancellationToken cancellationToken = default) =>
        await DbSet
            .AsNoTracking()
            .Include(l => l.Book)
            .Include(l => l.Member)
            .Include(l => l.Branch)
            .Where(l => l.MemberId == memberId && l.ReturnedAt == null)
            .OrderByDescending(l => l.BorrowedAt)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Loan>> GetOverdueLoansAsync(CancellationToken cancellationToken = default) =>
        await DbSet
            .AsNoTracking()
            .Include(l => l.Member)
            .Include(l => l.Book)
            .Include(l => l.Branch)
            .Where(l => l.ReturnedAt == null && l.DueAt < DateTime.UtcNow)
            .OrderBy(l => l.DueAt)
            .ToListAsync(cancellationToken);

    public async Task<(IReadOnlyList<Loan> Items, int TotalCount)> GetPagedAsync(
        LoanStatus? status,
        int? memberId,
        int? bookId,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet
            .AsNoTracking()
            .Include(l => l.Member)
            .Include(l => l.Book)
            .Include(l => l.Branch)
            .AsQueryable();

        if (status.HasValue)
            query = query.Where(l => l.Status == status.Value);

        if (memberId.HasValue)
            query = query.Where(l => l.MemberId == memberId.Value);

        if (bookId.HasValue)
            query = query.Where(l => l.BookId == bookId.Value);

        var total = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderByDescending(l => l.BorrowedAt)
            .Skip(Math.Max(0, (page - 1) * pageSize))
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, total);
    }
}

public sealed class ReservationRepository(LibraryDbContext context) : GenericRepository<Reservation>(context), IReservationRepository
{
    public override async Task<IReadOnlyList<Reservation>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await DbSet
            .AsNoTracking()
            .Include(r => r.Book)
            .Include(r => r.Member)
            .Include(r => r.Branch)
            .OrderByDescending(r => r.ReservedAt)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Reservation>> GetByBookQueueAsync(int bookId, CancellationToken cancellationToken = default) =>
        await DbSet
            .AsNoTracking()
            .Include(r => r.Book)
            .Include(r => r.Member)
            .Where(r => r.BookId == bookId && (r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.ReadyForPickup))
            .OrderBy(r => r.QueuePosition)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Reservation>> GetByMemberAsync(int memberId, CancellationToken cancellationToken = default) =>
        await DbSet
            .AsNoTracking()
            .Include(r => r.Book)
            .Include(r => r.Member)
            .Where(r => r.MemberId == memberId)
            .OrderByDescending(r => r.ReservedAt)
            .ToListAsync(cancellationToken);

    public async Task<int> GetNextQueuePositionAsync(int bookId, CancellationToken cancellationToken = default)
    {
        var max = await DbSet
            .Where(r => r.BookId == bookId && (r.Status == ReservationStatus.Pending || r.Status == ReservationStatus.ReadyForPickup))
            .Select(r => (int?)r.QueuePosition)
            .MaxAsync(cancellationToken);

        return (max ?? 0) + 1;
    }
}
