using LibrarySystem.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LibrarySystem.Infrastructure.Persistence;

public static class DataSeeder
{
    public static async Task SeedAsync(LibraryDbContext context, CancellationToken ct = default)
    {
        await context.Database.MigrateAsync(ct);

        if (await context.Books.AnyAsync(ct)) return;

        var categories = new List<Category>
        {
            new() { Name = "Programming", Description = "Software development books" },
            new() { Name = "Fiction", Description = "Novels and stories" },
            new() { Name = "Science", Description = "Scientific literature" }
        };
        context.Categories.AddRange(categories);

        var authors = new List<Author>
        {
            new() { FirstName = "Robert", LastName = "Martin" },
            new() { FirstName = "Martin", LastName = "Fowler" },
            new() { FirstName = "Jane", LastName = "Austen" }
        };
        context.Authors.AddRange(authors);

        await context.SaveChangesAsync(ct);

        var books = new List<Book>
        {
            new() { ISBN = "978-0132350884", Title = "Clean Code", AuthorId = authors[0].Id, CategoryId = categories[0].Id, TotalCopies = 5, AvailableCopies = 5 },
            new() { ISBN = "978-0201633610", Title = "Design Patterns", AuthorId = authors[1].Id, CategoryId = categories[0].Id, TotalCopies = 3, AvailableCopies = 3 },
            new() { ISBN = "978-0141439518", Title = "Pride and Prejudice", AuthorId = authors[2].Id, CategoryId = categories[1].Id, TotalCopies = 2, AvailableCopies = 2 }
        };
        context.Books.AddRange(books);

        var members = new List<Member>
        {
            new() { MemberCode = "MEM-001", FullName = "Alice Johnson", Email = "alice@example.com" },
            new() { MemberCode = "MEM-002", FullName = "Bob Smith", Email = "bob@example.com" }
        };
        context.Members.AddRange(members);

        await context.SaveChangesAsync(ct);
    }
}