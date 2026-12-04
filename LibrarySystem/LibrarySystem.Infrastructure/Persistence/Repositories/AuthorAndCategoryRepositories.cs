using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LibrarySystem.Infrastructure.Persistence.Repositories;

public sealed class AuthorRepository(LibraryDbContext context) : GenericRepository<Author>(context), IAuthorRepository
{
    public override async Task<IReadOnlyList<Author>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await DbSet.AsNoTracking().Include(a => a.Books).OrderBy(a => a.LastName).ToListAsync(cancellationToken);

    public async Task<Author?> GetWithBooksAsync(int id, CancellationToken cancellationToken = default) =>
        await DbSet.Include(a => a.Books).FirstOrDefaultAsync(a => a.Id == id, cancellationToken);

    public async Task<IReadOnlyList<Author>> SearchByNameAsync(string query, CancellationToken cancellationToken = default)
    {
        var term = query.Trim().ToLower();
        return await DbSet
            .AsNoTracking()
            .Include(a => a.Books)
            .Where(a => a.FirstName.ToLower().Contains(term) || a.LastName.ToLower().Contains(term))
            .OrderBy(a => a.LastName)
            .ToListAsync(cancellationToken);
    }
}

public sealed class CategoryRepository(LibraryDbContext context) : GenericRepository<Category>(context), ICategoryRepository
{
    public async Task<Category?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default) =>
        await DbSet.FirstOrDefaultAsync(c => c.Slug == slug, cancellationToken);

    public async Task<IReadOnlyList<Category>> GetWithBookCountsAsync(CancellationToken cancellationToken = default) =>
        await DbSet.AsNoTracking().Include(c => c.Books).OrderBy(c => c.Name).ToListAsync(cancellationToken);
}
