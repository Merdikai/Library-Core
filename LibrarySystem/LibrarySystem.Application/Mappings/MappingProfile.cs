using AutoMapper;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Application.Mappings;

public sealed class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Book, BookDto>()
            .ForCtorParam("AuthorName", opt => opt.MapFrom(s => s.Author != null ? s.Author.FullName : string.Empty))
            .ForCtorParam("CategoryName", opt => opt.MapFrom(s => s.Category != null ? s.Category.Name : string.Empty))
            .ForCtorParam("CategoryColor", opt => opt.MapFrom(s => s.Category != null ? s.Category.AccentColor : null))
            .ForCtorParam("BranchName", opt => opt.MapFrom(s => s.Branch != null ? s.Branch.Name : null));

        CreateMap<Author, AuthorDto>()
            .ForCtorParam("FullName", opt => opt.MapFrom(s => s.FullName))
            .ForCtorParam("BookCount", opt => opt.MapFrom(s => s.Books.Count(b => !b.IsDeleted)));

        CreateMap<Category, CategoryDto>()
            .ForCtorParam("BookCount", opt => opt.MapFrom(s => s.Books.Count(b => !b.IsDeleted)));

        CreateMap<LibraryBranch, BranchDto>()
            .ForCtorParam("BookCount", opt => opt.MapFrom(s => s.Books.Count(b => !b.IsDeleted)));

        CreateMap<Member, MemberDto>()
            .ForCtorParam("ActiveLoanCount", opt => opt.MapFrom(s => s.Loans.Count(l => l.Status == LoanStatus.Active || l.Status == LoanStatus.Overdue)))
            .ForCtorParam("PreferredBranchName", opt => opt.MapFrom(s => s.PreferredBranch != null ? s.PreferredBranch.Name : null));

        CreateMap<Loan, LoanDto>()
            .ForCtorParam("MemberName", opt => opt.MapFrom(s => s.Member != null ? s.Member.FullName : string.Empty))
            .ForCtorParam("MemberCode", opt => opt.MapFrom(s => s.Member != null ? s.Member.MemberCode : string.Empty))
            .ForCtorParam("BookTitle", opt => opt.MapFrom(s => s.Book != null ? s.Book.Title : string.Empty))
            .ForCtorParam("BookIsbn", opt => opt.MapFrom(s => s.Book != null ? s.Book.ISBN : string.Empty))
            .ForCtorParam("BookCoverUrl", opt => opt.MapFrom(s => s.Book != null ? s.Book.CoverImageUrl : null))
            .ForCtorParam("BranchName", opt => opt.MapFrom(s => s.Branch != null ? s.Branch.Name : null))
            .ForCtorParam("IsOverdue", opt => opt.MapFrom(s => s.ReturnedAt == null && s.DueAt < DateTime.UtcNow));

        CreateMap<Reservation, ReservationDto>()
            .ForCtorParam("BookTitle", opt => opt.MapFrom(s => s.Book != null ? s.Book.Title : string.Empty))
            .ForCtorParam("BookIsbn", opt => opt.MapFrom(s => s.Book != null ? s.Book.ISBN : string.Empty))
            .ForCtorParam("MemberName", opt => opt.MapFrom(s => s.Member != null ? s.Member.FullName : string.Empty))
            .ForCtorParam("MemberCode", opt => opt.MapFrom(s => s.Member != null ? s.Member.MemberCode : string.Empty))
            .ForCtorParam("BranchName", opt => opt.MapFrom(s => s.Branch != null ? s.Branch.Name : null));

        CreateMap<BookReview, BookReviewDto>()
            .ForCtorParam("MemberName", opt => opt.MapFrom(s => s.Member != null ? s.Member.FullName : string.Empty));

        CreateMap<Notification, NotificationDto>();

        CreateMap<FinePayment, FinePaymentDto>()
            .ForCtorParam("MemberName", opt => opt.MapFrom(s => s.Member != null ? s.Member.FullName : string.Empty));
    }
}
