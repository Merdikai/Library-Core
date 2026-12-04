using LibrarySystem.Domain.Entities;

namespace LibrarySystem.Domain.Interfaces;

public interface IAuthorRepository : IRepository<Author>
{
    Task<Author?> GetWithBooksAsync(int id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Author>> SearchByNameAsync(string query, CancellationToken cancellationToken = default);
}

public interface ICategoryRepository : IRepository<Category>
{
    Task<Category?> GetBySlugAsync(string slug, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Category>> GetWithBookCountsAsync(CancellationToken cancellationToken = default);
}
