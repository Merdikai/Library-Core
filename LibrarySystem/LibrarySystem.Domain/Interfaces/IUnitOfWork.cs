using LibrarySystem.Domain.Entities;

namespace LibrarySystem.Domain.Interfaces;

public interface IBranchRepository : IRepository<LibraryBranch>
{
    Task<LibraryBranch?> GetByCodeAsync(string code, CancellationToken cancellationToken = default);
}

public interface IReviewRepository : IRepository<BookReview>
{
    Task<IReadOnlyList<BookReview>> GetByBookIdAsync(int bookId, CancellationToken cancellationToken = default);
}

public interface INotificationRepository : IRepository<Notification>
{
    Task<IReadOnlyList<Notification>> GetUnreadByMemberAsync(int memberId, CancellationToken cancellationToken = default);
}

public interface IUnitOfWork : IDisposable
{
    IBookRepository Books { get; }
    IAuthorRepository Authors { get; }
    ICategoryRepository Categories { get; }
    IMemberRepository Members { get; }
    ILoanRepository Loans { get; }
    IReservationRepository Reservations { get; }
    IBranchRepository Branches { get; }
    IReviewRepository Reviews { get; }
    INotificationRepository Notifications { get; }
    IRepository<BookCopy> BookCopies { get; }
    IRepository<FinePayment> FinePayments { get; }
    IRepository<ReadingList> ReadingLists { get; }
    IRepository<AuditLog> AuditLogs { get; }
    IRepository<AppUser> Users { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
