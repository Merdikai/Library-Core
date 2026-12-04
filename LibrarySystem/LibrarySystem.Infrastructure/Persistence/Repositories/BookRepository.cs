using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LibrarySystem.Infrastructure.Persistence.Repositories;

public sealed class BookRepository(LibraryDbContext context) : GenericRepository<Book>(context), IBookRepository
{
    public async Task<Book?> GetWithDetailsAsync(int id, CancellationToken cancellationToken = default) =>
        await DbSet
            .Include(b => b.Author)
            .Include(b => b.Category)
            .Include(b => b.Branch)
            .FirstOrDefaultAsync(b => b.Id == id, cancellationToken);

    public async Task<Book?> GetByIsbnAsync(string isbn, CancellationToken cancellationToken = default) =>
        await DbSet.FirstOrDefaultAsync(b => b.ISBN == isbn, cancellationToken);

    public async Task<(IReadOnlyList<Book> Items, int TotalCount)> SearchAsync(
        string? searchTerm,
        int? categoryId,
        int? authorId,
        int? branchId,
        bool? availableOnly,
        string? sortBy,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = DbSet
            .AsNoTracking()
            .Include(b => b.Author)
            .Include(b => b.Category)
            .Include(b => b.Branch)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchTerm))
        {
            var term = searchTerm.Trim().ToLower();
            query = query.Where(b =>
                b.Title.ToLower().Contains(term) ||
                b.ISBN.ToLower().Contains(term) ||
                b.Author.FirstName.ToLower().Contains(term) ||
                b.Author.LastName.ToLower().Contains(term) ||
                (b.Publisher != null && b.Publisher.ToLower().Contains(term)));
        }

        if (categoryId.HasValue)
            query = query.Where(b => b.CategoryId == categoryId.Value);

        if (authorId.HasValue)
            query = query.Where(b => b.AuthorId == authorId.Value);

        if (branchId.HasValue)
            query = query.Where(b => b.BranchId == branchId.Value);

        if (availableOnly == true)
            query = query.Where(b => b.AvailableCopies > 0);

        query = sortBy?.ToLowerInvariant() switch
        {
            "rating" => query.OrderByDescending(b => b.AverageRating).ThenBy(b => b.Title),
            "newest" => query.OrderByDescending(b => b.PublicationYear).ThenBy(b => b.Title),
            "available" => query.OrderByDescending(b => b.AvailableCopies).ThenBy(b => b.Title),
            _ => query.OrderBy(b => b.Title)
        };

        var total = await query.CountAsync(cancellationToken);
        var items = await query
            .Skip(Math.Max(0, (page - 1) * pageSize))
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, total);
    }

    public async Task<IReadOnlyList<Book>> GetFeaturedAsync(int count = 6, CancellationToken cancellationToken = default) =>
        await DbSet
            .AsNoTracking()
            .Include(b => b.Author)
            .Include(b => b.Category)
            .Include(b => b.Branch)
            .OrderByDescending(b => b.IsFeatured)
            .ThenByDescending(b => b.AverageRating)
            .Take(count)
            .ToListAsync(cancellationToken);
}
