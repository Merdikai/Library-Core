using LibrarySystem.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LibrarySystem.Infrastructure.Persistence.Configurations;

public class MemberConfiguration : IEntityTypeConfiguration<Member>
{
    public void Configure(EntityTypeBuilder<Member> builder)
    {
        builder.HasKey(m => m.Id);
        builder.HasQueryFilter(m => !m.IsDeleted);

        builder.Property(m => m.MemberCode).IsRequired().HasMaxLength(32);
        builder.HasIndex(m => m.MemberCode).IsUnique();

        builder.Property(m => m.FullName).IsRequired().HasMaxLength(150);
        builder.Property(m => m.Email).IsRequired().HasMaxLength(180);
        builder.HasIndex(m => m.Email).IsUnique();

        builder.Property(m => m.PhoneNumber).HasMaxLength(30);
        builder.Property(m => m.OutstandingFines).HasPrecision(10, 2);

        builder.HasOne(m => m.PreferredBranch)
            .WithMany(b => b.Members)
            .HasForeignKey(m => m.PreferredBranchId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
