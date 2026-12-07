using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LibrarySystem.Infrastructure.Persistence.Repositories;

public sealed class BranchRepository(LibraryDbContext context) : GenericRepository<LibraryBranch>(context), IBranchRepository
{
    public override async Task<IReadOnlyList<LibraryBranch>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await DbSet.AsNoTracking().Include(b => b.Books).OrderByDescending(b => b.IsMainBranch).ThenBy(b => b.Name).ToListAsync(cancellationToken);

    public async Task<LibraryBranch?> GetByCodeAsync(string code, CancellationToken cancellationToken = default) =>
        await DbSet.FirstOrDefaultAsync(b => b.Code == code, cancellationToken);
}

public sealed class ReviewRepository(LibraryDbContext context) : GenericRepository<BookReview>(context), IReviewRepository
{
    public async Task<IReadOnlyList<BookReview>> GetByBookIdAsync(int bookId, CancellationToken cancellationToken = default) =>
        await DbSet
            .AsNoTracking()
            .Include(r => r.Member)
            .Where(r => r.BookId == bookId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync(cancellationToken);
}

public sealed class NotificationRepository(LibraryDbContext context) : GenericRepository<Notification>(context), INotificationRepository
{
    public async Task<IReadOnlyList<Notification>> GetUnreadByMemberAsync(int memberId, CancellationToken cancellationToken = default) =>
        await DbSet
            .AsNoTracking()
            .Where(n => n.MemberId == memberId && !n.IsRead)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync(cancellationToken);
}

public sealed class ReadingListRepository(LibraryDbContext context) : GenericRepository<ReadingList>(context)
{
    public override async Task<IReadOnlyList<ReadingList>> GetAllAsync(CancellationToken cancellationToken = default) =>
        await DbSet.AsNoTracking().Include(r => r.Items).Where(r => !r.IsDeleted).OrderByDescending(r => r.CreatedAt).ToListAsync(cancellationToken);

    public override async Task<ReadingList?> GetByIdAsync(int id, CancellationToken cancellationToken = default) =>
        await DbSet.Include(r => r.Items).FirstOrDefaultAsync(r => r.Id == id, cancellationToken);
}

public sealed class UnitOfWork(LibraryDbContext context) : IUnitOfWork
{
    public IBookRepository Books { get; } = new BookRepository(context);
    public IAuthorRepository Authors { get; } = new AuthorRepository(context);
    public ICategoryRepository Categories { get; } = new CategoryRepository(context);
    public IMemberRepository Members { get; } = new MemberRepository(context);
    public ILoanRepository Loans { get; } = new LoanRepository(context);
    public IReservationRepository Reservations { get; } = new ReservationRepository(context);
    public IBranchRepository Branches { get; } = new BranchRepository(context);
    public IReviewRepository Reviews { get; } = new ReviewRepository(context);
    public INotificationRepository Notifications { get; } = new NotificationRepository(context);
    public IRepository<BookCopy> BookCopies { get; } = new GenericRepository<BookCopy>(context);
    public IRepository<FinePayment> FinePayments { get; } = new GenericRepository<FinePayment>(context);
    public IRepository<ReadingList> ReadingLists { get; } = new ReadingListRepository(context);
    public IRepository<AuditLog> AuditLogs { get; } = new GenericRepository<AuditLog>(context);
    public IRepository<AppUser> Users { get; } = new GenericRepository<AppUser>(context);

    public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default) =>
        context.SaveChangesAsync(cancellationToken);

    public void Dispose() => context.Dispose();
}
