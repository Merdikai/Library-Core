using AutoMapper;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Mappings;
using LibrarySystem.Domain.Entities;
using Microsoft.Extensions.Logging.Abstractions;

namespace LibrarySystem.Tests;

public class MappingProfileTests
{
    [Fact]
    public void MappingProfile_ConfigurationIsValidAndMapsBook()
    {
        var config = new MapperConfiguration(cfg => cfg.AddProfile<MappingProfile>(), NullLoggerFactory.Instance);
        var mapper = config.CreateMapper();

        var book = new Book
        {
            Id = 42,
            ISBN = "978-0-13-468599-1",
            Title = "Clean Code",
            Author = new Author { FirstName = "Robert", LastName = "Martin" },
            Category = new Category { Name = "Software Architecture", AccentColor = "#3b82f6" },
            TotalCopies = 5,
            AvailableCopies = 3
        };

        var dto = mapper.Map<BookDto>(book);
        Assert.Equal("Clean Code", dto.Title);
        Assert.Equal("Robert Martin", dto.AuthorName);
        Assert.Equal("Software Architecture", dto.CategoryName);
    }
}
