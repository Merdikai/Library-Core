using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Domain.Interfaces;

public interface ILoanRepository : IRepository<Loan>
{
    Task<Loan?> GetWithDetailsAsync(int id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Loan>> GetActiveByMemberAsync(int memberId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Loan>> GetOverdueLoansAsync(CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Loan> Items, int TotalCount)> GetPagedAsync(
        LoanStatus? status,
        int? memberId,
        int? bookId,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default);
}

public interface IReservationRepository : IRepository<Reservation>
{
    Task<IReadOnlyList<Reservation>> GetByBookQueueAsync(int bookId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Reservation>> GetByMemberAsync(int memberId, CancellationToken cancellationToken = default);
    Task<int> GetNextQueuePositionAsync(int bookId, CancellationToken cancellationToken = default);
}
