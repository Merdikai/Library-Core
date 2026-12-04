using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LibrarySystem.Infrastructure.Persistence.Repositories;

public sealed class MemberRepository(LibraryDbContext context) : GenericRepository<Member>(context), IMemberRepository
{
    public async Task<Member?> GetByCodeAsync(string memberCode, CancellationToken cancellationToken = default) =>
        await DbSet.FirstOrDefaultAsync(m => m.MemberCode == memberCode, cancellationToken);

    public async Task<Member?> GetByEmailAsync(string email, CancellationToken cancellationToken = default) =>
        await DbSet.FirstOrDefaultAsync(m => m.Email.ToLower() == email.ToLower(), cancellationToken);

    public async Task<Member?> GetWithLoansAsync(int id, CancellationToken cancellationToken = default) =>
        await DbSet
            .Include(m => m.Loans)
            .Include(m => m.PreferredBranch)
            .FirstOrDefaultAsync(m => m.Id == id, cancellationToken);

    public async Task<(IReadOnlyList<Member> Items, int TotalCount)> SearchAsync(
        string? searchTerm,
        bool? activeOnly,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet
            .AsNoTracking()
            .Include(m => m.Loans)
            .Include(m => m.PreferredBranch)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.Trim().ToLower();
            query = query.Where(m =>
                m.FullName.ToLower().Contains(term) ||
                m.Email.ToLower().Contains(term) ||
                m.MemberCode.ToLower().Contains(term));
        }

        if (activeOnly.HasValue)
            query = query.Where(m => m.IsActive == activeOnly.Value);

        var total = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderByDescending(m => m.JoinedAt)
            .Skip(Math.Max(0, (page - 1) * pageSize))
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, total);
    }
}
