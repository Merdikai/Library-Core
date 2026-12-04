using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace LibrarySystem.Infrastructure.Persistence;

public sealed class LibraryDbContextFactory : IDesignTimeDbContextFactory<LibraryDbContext>
{
    public LibraryDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<LibraryDbContext>();
        var pgConn = Environment.GetEnvironmentVariable("LIBRARYCORE_PG_CONNECTION");

        if (!string.IsNullOrWhiteSpace(pgConn))
            optionsBuilder.UseNpgsql(pgConn);
        else
            optionsBuilder.UseSqlite("Data Source=librarycore.db");

        return new LibraryDbContext(optionsBuilder.Options);
    }
}
