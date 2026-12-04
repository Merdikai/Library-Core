using LibrarySystem.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibrarySystem.Infrastructure.Persistence.Configurations;

public class BookConfiguration : IEntityTypeConfiguration<Book>
{
    public void Configure(EntityTypeBuilder<Book> builder)
    {
        builder.HasKey(b => b.Id);
        builder.HasQueryFilter(b => !b.IsDeleted);

        builder.Property(b => b.ISBN).IsRequired().HasMaxLength(20);
        builder.HasIndex(b => b.ISBN).IsUnique();

        builder.Property(b => b.Title).IsRequired().HasMaxLength(200);
        builder.Property(b => b.Subtitle).HasMaxLength(250);
        builder.Property(b => b.Publisher).HasMaxLength(150);
        builder.Property(b => b.Language).HasMaxLength(50);
        builder.Property(b => b.ShelfLocation).HasMaxLength(50);
        builder.Property(b => b.AverageRating).HasPrecision(3, 2);

        builder.HasOne(b => b.Author)
            .WithMany(a => a.Books)
            .HasForeignKey(b => b.AuthorId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(b => b.Category)
            .WithMany(c => c.Books)
            .HasForeignKey(b => b.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(b => b.Branch)
            .WithMany(br => br.Books)
            .HasForeignKey(b => b.BranchId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
