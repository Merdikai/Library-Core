using LibrarySystem.Domain.Entities;

namespace LibrarySystem.Domain.Interfaces;

public interface IMemberRepository : IRepository<Member>
{
    Task<Member?> GetByCodeAsync(string memberCode, CancellationToken cancellationToken = default);
    Task<Member?> GetByEmailAsync(string email, CancellationToken cancellationToken = default);
    Task<Member?> GetWithLoansAsync(int id, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Member> Items, int TotalCount)> SearchAsync(
        string? searchTerm,
        bool? activeOnly,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default);
}
