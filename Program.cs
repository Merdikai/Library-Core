using LibraryCore.Models;
using LibraryCore.Services;

var service = new LibraryService();

// Test due date calculation
var borrowedAt = new DateTime(2026, 10, 1);
var dueAt = service.CalculateDueDate(borrowedAt);
Console.WriteLine($"Borrowed: {borrowedAt:yyyy-MM-dd}, Due: {dueAt:yyyy-MM-dd}");

// Test late fee
var returnedAt = new DateTime(2026, 10, 20); // 5 days late
var lateFee = service.CalculateLateFee(dueAt, returnedAt);
Console.WriteLine($"Late fee: ${lateFee:F2}");

// Test borrow eligibility
Console.WriteLine($"Can borrow (2 active, no overdue): {service.CanBorrow(2, false)}");
Console.WriteLine($"Can borrow (3 active): {service.CanBorrow(3, false)}");
Console.WriteLine($"Can borrow (has overdue): {service.CanBorrow(1, true)}");

// Test book availability
var book = new Book
{
    ISBN = "978-0-13-468599-1",
    Title = "Clean Code",
    Author = "Robert Martin",
    Category = "Programming",
    TotalCopies = 5,
    AvailableCopies = 2
};
Console.WriteLine($"Is '{book.Title}' available? {service.IsBookAvailable(book)}");