using AutoMapper;
using LibrarySystem.Application.Commands.Branches;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Queries.Operations;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Branches;

public sealed class BranchHandlers(IUnitOfWork unitOfWork, IMapper mapper) :
    IRequestHandler<GetBranchesQuery, IReadOnlyList<BranchDto>>,
    IRequestHandler<CreateBranchCommand, BranchDto>,
    IRequestHandler<UpdateBranchCommand, BranchDto>
{
    public async Task<IReadOnlyList<BranchDto>> Handle(GetBranchesQuery request, CancellationToken cancellationToken)
    {
        var branches = await unitOfWork.Branches.GetAllAsync(cancellationToken);
        return mapper.Map<IReadOnlyList<BranchDto>>(branches);
    }

    public async Task<BranchDto> Handle(CreateBranchCommand request, CancellationToken cancellationToken)
    {
        var branch = new LibraryBranch
        {
            Name = request.Name.Trim(),
            Code = request.Code.Trim().ToUpperInvariant(),
            Address = request.Address.Trim(),
            City = request.City.Trim(),
            Phone = request.Phone.Trim(),
            Email = request.Email.Trim(),
            OpeningHours = request.OpeningHours.Trim(),
            SeatingCapacity = request.SeatingCapacity,
            IsMainBranch = request.IsMainBranch,
            IsActive = true
        };

        await unitOfWork.Branches.AddAsync(branch, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<BranchDto>(branch);
    }

    public async Task<BranchDto> Handle(UpdateBranchCommand request, CancellationToken cancellationToken)
    {
        var branch = await unitOfWork.Branches.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(LibraryBranch), request.Id);

        branch.Name = request.Name.Trim();
        branch.Address = request.Address.Trim();
        branch.City = request.City.Trim();
        branch.Phone = request.Phone.Trim();
        branch.Email = request.Email.Trim();
        branch.OpeningHours = request.OpeningHours.Trim();
        branch.SeatingCapacity = request.SeatingCapacity;
        branch.IsActive = request.IsActive;
        branch.UpdatedAt = DateTime.UtcNow;

        unitOfWork.Branches.Update(branch);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<BranchDto>(branch);
    }
}
