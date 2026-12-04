using AutoMapper;
using LibrarySystem.Application.Commands.Auth;
using LibrarySystem.Application.Commands.Authors;
using LibrarySystem.Application.Commands.Books;
using LibrarySystem.Application.Commands.Branches;
using LibrarySystem.Application.Commands.Categories;
using LibrarySystem.Application.Commands.Loans;
using LibrarySystem.Application.Commands.Members;
using LibrarySystem.Application.Commands.Reservations;
using LibrarySystem.Api.DTOs;

namespace LibrarySystem.Api.Mappings;

public sealed class ApiMappingProfile : Profile
{
    public ApiMappingProfile()
    {
        CreateMap<CreateBookRequest, CreateBookCommand>();
        CreateMap<CreateAuthorRequest, CreateAuthorCommand>();
        CreateMap<CreateCategoryRequest, CreateCategoryCommand>();
        CreateMap<CreateBranchRequest, CreateBranchCommand>();
        CreateMap<CreateMemberRequest, CreateMemberCommand>();
        CreateMap<BorrowBookRequest, BorrowBookCommand>();
        CreateMap<CreateReservationRequest, CreateReservationCommand>();
        CreateMap<LoginRequest, LoginCommand>();
        CreateMap<RegisterRequest, RegisterCommand>();
    }
}
