using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.Branches;

public sealed record CreateBranchCommand(
    string Name,
    string Code,
    string Address,
    string City,
    string Phone,
    string Email,
    string OpeningHours,
    int SeatingCapacity,
    bool IsMainBranch
) : IRequest<BranchDto>;

public sealed record UpdateBranchCommand(
    int Id,
    string Name,
    string Address,
    string City,
    string Phone,
    string Email,
    string OpeningHours,
    int SeatingCapacity,
    bool IsActive
) : IRequest<BranchDto>;
