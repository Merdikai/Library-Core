using LibrarySystem.Application.Interfaces;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Infrastructure.Identity;
using Microsoft.EntityFrameworkCore;

namespace LibrarySystem.Infrastructure.Persistence;

public static class DataSeeder
{
    public static async Task SeedAsync(LibraryDbContext context)
    {
        if (await context.Books.AnyAsync())
            return;

        var branches = new List<LibraryBranch>
        {
            new() { Name = "Addis Central Atrium", Code = "ACA-01", Address = "Churchill Ave 42", City = "Addis Ababa", Phone = "+251-11-550-1001", Email = "central@librarycore.io", OpeningHours = "07:30 - 22:00", SeatingCapacity = 320, IsMainBranch = true },
            new() { Name = "Bole Innovation Hub", Code = "BIH-02", Address = "Cameroon St 18", City = "Addis Ababa", Phone = "+251-11-662-2040", Email = "bole@librarycore.io", OpeningHours = "08:00 - 21:00", SeatingCapacity = 180, IsMainBranch = false },
            new() { Name = "Piazza Heritage Wing", Code = "PHW-03", Address = "Adwa Square 7", City = "Addis Ababa", Phone = "+251-11-111-3090", Email = "piazza@librarycore.io", OpeningHours = "08:30 - 19:00", SeatingCapacity = 140, IsMainBranch = false }
        };
        await context.Branches.AddRangeAsync(branches);
        await context.SaveChangesAsync();

        var categories = new List<Category>
        {
            new() { Name = "Software Architecture", Slug = "software-architecture", Description = "Clean architecture, distributed systems, and engineering craft.", AccentColor = "#06B6D4", IconName = "cpu" },
            new() { Name = "Artificial Intelligence", Slug = "artificial-intelligence", Description = "Neural networks, deep learning, and autonomous agents.", AccentColor = "#8B5CF6", IconName = "sparkles" },
            new() { Name = "Ethiopian Literature", Slug = "ethiopian-literature", Description = "Classic and contemporary Amharic and Ethiopian literary works.", AccentColor = "#F59E0B", IconName = "feather" },
            new() { Name = "Design & Architecture", Slug = "design-architecture", Description = "Human-centered design, typography, and spatial systems.", AccentColor = "#10B981", IconName = "compass" },
            new() { Name = "Science & Cosmos", Slug = "science-cosmos", Description = "Physics, mathematics, and the frontiers of discovery.", AccentColor = "#3B82F6", IconName = "atom" },
            new() { Name = "History & Civilization", Slug = "history-civilization", Description = "World history, philosophy, and cultural evolution.", AccentColor = "#EC4899", IconName = "globe" }
        };
        await context.Categories.AddRangeAsync(categories);
        await context.SaveChangesAsync();

        var authors = new List<Author>
        {
            new() { FirstName = "Robert", LastName = "Martin", Nationality = "American", Bio = "Software engineer and author of Clean Code and Clean Architecture." },
            new() { FirstName = "Martin", LastName = "Fowler", Nationality = "British", Bio = "Chief Scientist at Thoughtworks and pioneer of enterprise patterns." },
            new() { FirstName = "Haddis", LastName = "Alemayehu", Nationality = "Ethiopian", Bio = "Renowned Ethiopian novelist and statesman, author of Fikir Eske Mekabir." },
            new() { FirstName = "Baalu", LastName = "Girma", Nationality = "Ethiopian", Bio = "Influential Ethiopian journalist and novelist, author of Oromay." },
            new() { FirstName = "Don", LastName = "Norman", Nationality = "American", Bio = "Co-founder of Nielsen Norman Group and author of The Design of Everyday Things." },
            new() { FirstName = "Martin", LastName = "Kleppmann", Nationality = "German", Bio = "Researcher in distributed systems and author of Designing Data-Intensive Applications." },
            new() { FirstName = "Yuval Noah", LastName = "Harari", Nationality = "Israeli", Bio = "Historian and author of Sapiens and Nexus." },
            new() { FirstName = "Carl", LastName = "Sagan", Nationality = "American", Bio = "Astrophysicist and Pulitzer Prize-winning author of Cosmos." }
        };
        await context.Authors.AddRangeAsync(authors);
        await context.SaveChangesAsync();

        var books = new List<Book>
        {
            new() { ISBN = "978-0-13-468599-1", Title = "Clean Architecture", Subtitle = "A Craftsman's Guide to Software Structure and Design", Publisher = "Pearson", PublicationYear = 2017, PageCount = 432, Format = BookFormat.Hardcover, ShelfLocation = "A1-04", IsFeatured = true, AverageRating = 4.9m, ReviewCount = 2, AuthorId = authors[0].Id, CategoryId = categories[0].Id, BranchId = branches[0].Id, TotalCopies = 6, AvailableCopies = 4, Description = "Practical software architecture principles for building maintainable, testable enterprise systems." },
            new() { ISBN = "978-1-44-937332-0", Title = "Designing Data-Intensive Applications", Subtitle = "The Big Ideas Behind Reliable, Scalable, and Maintainable Systems", Publisher = "O'Reilly Media", PublicationYear = 2017, PageCount = 616, Format = BookFormat.Hardcover, ShelfLocation = "A1-12", IsFeatured = true, AverageRating = 4.95m, ReviewCount = 1, AuthorId = authors[5].Id, CategoryId = categories[0].Id, BranchId = branches[1].Id, TotalCopies = 5, AvailableCopies = 3, Description = "Deep dive into distributed consensus, replication, partitioning, and stream processing." },
            new() { ISBN = "978-0-20-163361-0", Title = "Patterns of Enterprise Application Architecture", Subtitle = "Foundational Blueprints for Business Software", Publisher = "Addison-Wesley", PublicationYear = 2002, PageCount = 560, Format = BookFormat.Hardcover, ShelfLocation = "A2-01", IsFeatured = false, AverageRating = 4.7m, ReviewCount = 1, AuthorId = authors[1].Id, CategoryId = categories[0].Id, BranchId = branches[0].Id, TotalCopies = 4, AvailableCopies = 4, Description = "Classic catalog of enterprise architectural patterns including Domain Model, Unit of Work, and Repository." },
            new() { ISBN = "978-9-99-440001-1", Title = "Fikir Eske Mekabir", Subtitle = "Love Unto the Grave", Publisher = "Kuraz Publishing", PublicationYear = 1968, PageCount = 540, Language = "Amharic", Format = BookFormat.Hardcover, ShelfLocation = "E1-01", IsFeatured = true, AverageRating = 5.0m, ReviewCount = 2, AuthorId = authors[2].Id, CategoryId = categories[2].Id, BranchId = branches[2].Id, TotalCopies = 8, AvailableCopies = 6, Description = "Monumental Amharic literary masterpiece exploring love, feudal society, and human dignity." },
            new() { ISBN = "978-9-99-440002-8", Title = "Oromay", Subtitle = "Chronicles of the Red Star", Publisher = "Kuraz Publishing", PublicationYear = 1983, PageCount = 380, Language = "Amharic", Format = BookFormat.Paperback, ShelfLocation = "E1-05", IsFeatured = true, AverageRating = 4.85m, ReviewCount = 1, AuthorId = authors[3].Id, CategoryId = categories[2].Id, BranchId = branches[2].Id, TotalCopies = 5, AvailableCopies = 4, Description = "Gripping historical novel examining truth, loyalty, and journalism in modern Ethiopia." },
            new() { ISBN = "978-0-46-505065-9", Title = "The Design of Everyday Things", Subtitle = "Revised and Expanded Edition", Publisher = "Basic Books", PublicationYear = 2013, PageCount = 368, Format = BookFormat.Paperback, ShelfLocation = "D3-08", IsFeatured = true, AverageRating = 4.8m, ReviewCount = 1, AuthorId = authors[4].Id, CategoryId = categories[3].Id, BranchId = branches[1].Id, TotalCopies = 5, AvailableCopies = 5, Description = "Essential guide to affordances, signifiers, conceptual models, and intuitive human-centered design." },
            new() { ISBN = "978-0-06-231609-7", Title = "Sapiens", Subtitle = "A Brief History of Humankind", Publisher = "Harper", PublicationYear = 2015, PageCount = 464, Format = BookFormat.Hardcover, ShelfLocation = "H2-14", IsFeatured = true, AverageRating = 4.75m, ReviewCount = 1, AuthorId = authors[6].Id, CategoryId = categories[5].Id, BranchId = branches[0].Id, TotalCopies = 7, AvailableCopies = 5, Description = "Sweeping narrative of humanity from the Cognitive Revolution to the age of algorithms." },
            new() { ISBN = "978-0-34-553943-4", Title = "Cosmos", Subtitle = "A Personal Voyage", Publisher = "Ballantine Books", PublicationYear = 1980, PageCount = 396, Format = BookFormat.Hardcover, ShelfLocation = "S1-09", IsFeatured = false, AverageRating = 4.92m, ReviewCount = 1, AuthorId = authors[7].Id, CategoryId = categories[4].Id, BranchId = branches[0].Id, TotalCopies = 4, AvailableCopies = 3, Description = "Poetic exploration of cosmic evolution, science, and humanity's place in the universe." }
        };
        await context.Books.AddRangeAsync(books);
        await context.SaveChangesAsync();

        var copies = new List<BookCopy>();
        foreach (var b in books)
        {
            for (int c = 1; c <= b.TotalCopies; c++)
            {
                copies.Add(new BookCopy
                {
                    BookId = b.Id,
                    BranchId = b.BranchId,
                    Barcode = $"LC-{b.Id:D4}-{c:D2}",
                    Condition = c == 1 ? BookCondition.New : BookCondition.Good,
                    IsAvailable = c <= b.AvailableCopies,
                    ShelfCode = b.ShelfLocation
                });
            }
        }
        await context.BookCopies.AddRangeAsync(copies);
        await context.SaveChangesAsync();

        var members = new List<Member>
        {
            new() { MemberCode = "LIB-2026-1001", FullName = "Abebe Bikila", Email = "abebe@librarycore.io", PhoneNumber = "+251-911-234567", Tier = MemberTier.Faculty, Status = MemberStatus.Active, MaxBooksAllowed = 12, PreferredBranchId = branches[0].Id, MembershipExpiresAt = DateTime.UtcNow.AddYears(2) },
            new() { MemberCode = "LIB-2026-1002", FullName = "Sara Tadesse", Email = "sara@librarycore.io", PhoneNumber = "+251-912-345678", Tier = MemberTier.Researcher, Status = MemberStatus.Active, MaxBooksAllowed = 8, PreferredBranchId = branches[1].Id, MembershipExpiresAt = DateTime.UtcNow.AddYears(1) },
            new() { MemberCode = "LIB-2026-1003", FullName = "Dawit Mekonnen", Email = "dawit@librarycore.io", PhoneNumber = "+251-913-456789", Tier = MemberTier.Scholar, Status = MemberStatus.Active, MaxBooksAllowed = 5, OutstandingFines = 4.50m, PreferredBranchId = branches[0].Id, MembershipExpiresAt = DateTime.UtcNow.AddYears(1) },
            new() { MemberCode = "LIB-2026-1004", FullName = "Hanna Girma", Email = "hanna@librarycore.io", PhoneNumber = "+251-914-567890", Tier = MemberTier.Standard, Status = MemberStatus.Active, MaxBooksAllowed = 3, PreferredBranchId = branches[2].Id, MembershipExpiresAt = DateTime.UtcNow.AddMonths(9) }
        };
        await context.Members.AddRangeAsync(members);
        await context.SaveChangesAsync();

        var hasher = new PasswordHasher();
        await context.AppUsers.AddRangeAsync(
            new AppUser { Username = "admin", Email = "admin@librarycore.io", FullName = "Chief Librarian", PasswordHash = hasher.Hash("Admin@123"), Role = UserRole.Admin, IsActive = true },
            new AppUser { Username = "sara", Email = "sara@librarycore.io", FullName = "Sara Tadesse", PasswordHash = hasher.Hash("Reader@123"), Role = UserRole.Member, MemberId = members[1].Id, IsActive = true }
        );

        var now = DateTime.UtcNow;
        var loans = new List<Loan>
        {
            new() { BookId = books[0].Id, MemberId = members[0].Id, BranchId = branches[0].Id, BorrowedAt = now.AddDays(-6), DueAt = now.AddDays(8), Status = LoanStatus.Active },
            new() { BookId = books[1].Id, MemberId = members[1].Id, BranchId = branches[1].Id, BorrowedAt = now.AddDays(-18), DueAt = now.AddDays(-4), Status = LoanStatus.Overdue },
            new() { BookId = books[3].Id, MemberId = members[2].Id, BranchId = branches[2].Id, BorrowedAt = now.AddDays(-20), DueAt = now.AddDays(-6), ReturnedAt = now.AddDays(-3), LateFee = 4.50m, Status = LoanStatus.Returned },
            new() { BookId = books[6].Id, MemberId = members[3].Id, BranchId = branches[0].Id, BorrowedAt = now.AddDays(-2), DueAt = now.AddDays(12), Status = LoanStatus.Active }
        };
        await context.Loans.AddRangeAsync(loans);

        await context.Reservations.AddRangeAsync(
            new Reservation { BookId = books[1].Id, MemberId = members[0].Id, BranchId = branches[1].Id, ReservedAt = now.AddDays(-1), ExpiresAt = now.AddDays(4), QueuePosition = 1, Status = ReservationStatus.Pending },
            new Reservation { BookId = books[0].Id, MemberId = members[3].Id, BranchId = branches[0].Id, ReservedAt = now.AddHours(-6), ExpiresAt = now.AddDays(5), QueuePosition = 1, Status = ReservationStatus.ReadyForPickup }
        );

        await context.BookReviews.AddRangeAsync(
            new BookReview { BookId = books[0].Id, MemberId = members[0].Id, Rating = 5, Title = "Timeless architectural clarity", Comment = "Every software team should internalize the dependency rule.", IsVerifiedBorrower = true, HelpfulCount = 14 },
            new BookReview { BookId = books[3].Id, MemberId = members[2].Id, Rating = 5, Title = "Unforgettable literary depth", Comment = "A masterpiece of Ethiopian storytelling and social critique.", IsVerifiedBorrower = true, HelpfulCount = 21 }
        );

        var readingList = new ReadingList
        {
            MemberId = members[0].Id,
            Name = "Distributed Systems & Clean Architecture",
            Description = "Core engineering curriculum for senior architects.",
            IsPublic = true
        };
        readingList.Items.Add(new ReadingListItem { BookId = books[0].Id, SortOrder = 1, PersonalNote = "Read chapters 15-22 on Clean Boundaries" });
        readingList.Items.Add(new ReadingListItem { BookId = books[1].Id, SortOrder = 2, PersonalNote = "Focus on consensus & Raft" });
        await context.ReadingLists.AddAsync(readingList);

        await context.Notifications.AddRangeAsync(
            new Notification { MemberId = members[0].Id, Title = "Welcome to LibraryCore", Message = "Your Faculty tier gives you up to 12 concurrent loans.", Type = NotificationType.SystemAnnouncement },
            new Notification { MemberId = members[1].Id, Title = "Overdue Reminder", Message = "Designing Data-Intensive Applications is 4 days past due.", Type = NotificationType.OverdueAlert }
        );

        await context.AuditLogs.AddRangeAsync(
            new AuditLog { EntityName = "System", EntityId = "SEED", Action = "INITIALIZE", PerformedBy = "System", Details = "Seeded 3 branches, 8 books, 4 members, and active circulation" },
            new AuditLog { EntityName = "Loan", EntityId = "1", Action = "BORROW", PerformedBy = members[0].FullName, Details = $"Checked out '{books[0].Title}'" }
        );

        await context.SaveChangesAsync();
    }
}
