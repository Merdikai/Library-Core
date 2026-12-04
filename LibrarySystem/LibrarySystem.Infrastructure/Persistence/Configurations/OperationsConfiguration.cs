using LibrarySystem.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibrarySystem.Infrastructure.Persistence.Configurations;

public class AuthorConfiguration : IEntityTypeConfiguration<Author>
{
    public void Configure(EntityTypeBuilder<Author> builder)
    {
        builder.HasKey(a => a.Id);
        builder.HasQueryFilter(a => !a.IsDeleted);
        builder.Property(a => a.FirstName).IsRequired().HasMaxLength(100);
        builder.Property(a => a.LastName).IsRequired().HasMaxLength(100);
        builder.Property(a => a.Nationality).HasMaxLength(80);
    }
}

public class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> builder)
    {
        builder.HasKey(c => c.Id);
        builder.HasQueryFilter(c => !c.IsDeleted);
        builder.Property(c => c.Name).IsRequired().HasMaxLength(100);
        builder.Property(c => c.Slug).IsRequired().HasMaxLength(120);
        builder.HasIndex(c => c.Slug).IsUnique();
        builder.Property(c => c.AccentColor).HasMaxLength(20);
    }
}

public class OperationsConfiguration :
    IEntityTypeConfiguration<LibraryBranch>,
    IEntityTypeConfiguration<BookCopy>,
    IEntityTypeConfiguration<Reservation>,
    IEntityTypeConfiguration<BookReview>,
    IEntityTypeConfiguration<FinePayment>,
    IEntityTypeConfiguration<AppUser>
{
    public void Configure(EntityTypeBuilder<LibraryBranch> builder)
    {
        builder.HasKey(b => b.Id);
        builder.Property(b => b.Code).IsRequired().HasMaxLength(20);
        builder.HasIndex(b => b.Code).IsUnique();
        builder.Property(b => b.Name).IsRequired().HasMaxLength(150);
    }

    public void Configure(EntityTypeBuilder<BookCopy> builder)
    {
        builder.HasKey(c => c.Id);
        builder.Property(c => c.Barcode).IsRequired().HasMaxLength(40);
        builder.HasIndex(c => c.Barcode).IsUnique();
    }

    public void Configure(EntityTypeBuilder<Reservation> builder)
    {
        builder.HasKey(r => r.Id);
        builder.HasQueryFilter(r => !r.IsDeleted);
        builder.HasOne(r => r.Book).WithMany(b => b.Reservations).HasForeignKey(r => r.BookId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(r => r.Member).WithMany(m => m.Reservations).HasForeignKey(r => r.MemberId).OnDelete(DeleteBehavior.Restrict);
    }

    public void Configure(EntityTypeBuilder<BookReview> builder)
    {
        builder.HasKey(r => r.Id);
        builder.HasQueryFilter(r => !r.IsDeleted);
        builder.Property(r => r.Title).IsRequired().HasMaxLength(120);
        builder.HasOne(r => r.Book).WithMany(b => b.Reviews).HasForeignKey(r => r.BookId).OnDelete(DeleteBehavior.Cascade);
        builder.HasOne(r => r.Member).WithMany(m => m.Reviews).HasForeignKey(r => r.MemberId).OnDelete(DeleteBehavior.Restrict);
    }

    public void Configure(EntityTypeBuilder<FinePayment> builder)
    {
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Amount).HasPrecision(10, 2);
        builder.Property(p => p.TransactionReference).IsRequired().HasMaxLength(40);
    }

    public void Configure(EntityTypeBuilder<AppUser> builder)
    {
        builder.HasKey(u => u.Id);
        builder.Property(u => u.Username).IsRequired().HasMaxLength(60);
        builder.HasIndex(u => u.Username).IsUnique();
        builder.Property(u => u.Email).IsRequired().HasMaxLength(180);
        builder.HasIndex(u => u.Email).IsUnique();
    }
}
