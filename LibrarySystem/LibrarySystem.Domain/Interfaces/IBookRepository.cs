using LibrarySystem.Domain.Entities;

namespace LibrarySystem.Domain.Interfaces;

public interface IBookRepository : IRepository<Book>
{
    Task<Book?> GetWithDetailsAsync(int id, CancellationToken cancellationToken = default);
    Task<Book?> GetByIsbnAsync(string isbn, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Book> Items, int TotalCount)> SearchAsync(
        string? searchTerm,
        int? categoryId,
        int? authorId,
        int? branchId,
        bool? availableOnly,
        string? sortBy,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Book>> GetFeaturedAsync(int count = 6, CancellationToken cancellationToken = default);
}
