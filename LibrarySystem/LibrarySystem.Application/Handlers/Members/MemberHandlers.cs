using AutoMapper;
using LibrarySystem.Application.Commands.Members;
using LibrarySystem.Application.Common;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Queries.Members;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Members;

public sealed class MemberHandlers(IUnitOfWork unitOfWork, IMapper mapper) :
    IRequestHandler<GetMembersPagedQuery, PagedResult<MemberDto>>,
    IRequestHandler<GetMemberByIdQuery, MemberDto>,
    IRequestHandler<GetMemberLoansQuery, IReadOnlyList<LoanDto>>,
    IRequestHandler<GetMemberNotificationsQuery, IReadOnlyList<NotificationDto>>,
    IRequestHandler<CreateMemberCommand, MemberDto>,
    IRequestHandler<UpdateMemberCommand, MemberDto>,
    IRequestHandler<ToggleMemberStatusCommand, MemberDto>,
    IRequestHandler<PayFineCommand, FinePaymentDto>
{
    public async Task<PagedResult<MemberDto>> Handle(GetMembersPagedQuery request, CancellationToken cancellationToken)
    {
        var (items, total) = await unitOfWork.Members.SearchAsync(
            request.SearchTerm,
            request.ActiveOnly,
            request.Page,
            request.PageSize,
            cancellationToken);

        return new PagedResult<MemberDto>(
            mapper.Map<IReadOnlyList<MemberDto>>(items),
            total,
            request.Page,
            request.PageSize);
    }

    public async Task<MemberDto> Handle(GetMemberByIdQuery request, CancellationToken cancellationToken)
    {
        var member = await unitOfWork.Members.GetWithLoansAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.Id);
        return mapper.Map<MemberDto>(member);
    }

    public async Task<IReadOnlyList<LoanDto>> Handle(GetMemberLoansQuery request, CancellationToken cancellationToken)
    {
        var loans = await unitOfWork.Loans.GetActiveByMemberAsync(request.MemberId, cancellationToken);
        return mapper.Map<IReadOnlyList<LoanDto>>(loans);
    }

    public async Task<IReadOnlyList<NotificationDto>> Handle(GetMemberNotificationsQuery request, CancellationToken cancellationToken)
    {
        var notifications = await unitOfWork.Notifications.GetUnreadByMemberAsync(request.MemberId, cancellationToken);
        return mapper.Map<IReadOnlyList<NotificationDto>>(notifications);
    }

    public async Task<MemberDto> Handle(CreateMemberCommand request, CancellationToken cancellationToken)
    {
        var existing = await unitOfWork.Members.GetByEmailAsync(request.Email, cancellationToken);
        if (existing is not null)
            throw new ConflictException($"A member with email '{request.Email}' already exists.");

        var maxAllowed = request.Tier switch
        {
            MemberTier.Faculty => 12,
            MemberTier.Researcher => 8,
            MemberTier.Scholar => 5,
            _ => 3
        };

        var member = new Member
        {
            MemberCode = $"LIB-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(1000, 9999)}",
            FullName = request.FullName.Trim(),
            Email = request.Email.Trim().ToLowerInvariant(),
            PhoneNumber = request.PhoneNumber?.Trim(),
            Address = request.Address?.Trim(),
            Tier = request.Tier,
            Status = MemberStatus.Active,
            MaxBooksAllowed = maxAllowed,
            MembershipExpiresAt = DateTime.UtcNow.AddYears(1),
            PreferredBranchId = request.PreferredBranchId,
            IsActive = true
        };

        await unitOfWork.Members.AddAsync(member, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var created = await unitOfWork.Members.GetWithLoansAsync(member.Id, cancellationToken);
        return mapper.Map<MemberDto>(created);
    }

    public async Task<MemberDto> Handle(UpdateMemberCommand request, CancellationToken cancellationToken)
    {
        var member = await unitOfWork.Members.GetWithLoansAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.Id);

        member.FullName = request.FullName.Trim();
        member.Email = request.Email.Trim().ToLowerInvariant();
        member.PhoneNumber = request.PhoneNumber?.Trim();
        member.Address = request.Address?.Trim();
        member.Tier = request.Tier;
        member.Status = request.Status;
        member.MaxBooksAllowed = request.MaxBooksAllowed;
        member.PreferredBranchId = request.PreferredBranchId;
        member.UpdatedAt = DateTime.UtcNow;

        unitOfWork.Members.Update(member);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<MemberDto>(member);
    }

    public async Task<MemberDto> Handle(ToggleMemberStatusCommand request, CancellationToken cancellationToken)
    {
        var member = await unitOfWork.Members.GetWithLoansAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.Id);

        member.IsActive = request.IsActive;
        member.Status = request.IsActive ? MemberStatus.Active : MemberStatus.Suspended;
        member.UpdatedAt = DateTime.UtcNow;

        unitOfWork.Members.Update(member);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return mapper.Map<MemberDto>(member);
    }

    public async Task<FinePaymentDto> Handle(PayFineCommand request, CancellationToken cancellationToken)
    {
        var member = await unitOfWork.Members.GetByIdAsync(request.MemberId, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.MemberId);

        var appliedAmount = Math.Min(request.Amount, member.OutstandingFines);
        member.OutstandingFines = Math.Max(0m, member.OutstandingFines - appliedAmount);
        member.UpdatedAt = DateTime.UtcNow;
        unitOfWork.Members.Update(member);

        if (request.LoanId.HasValue)
        {
            var loan = await unitOfWork.Loans.GetByIdAsync(request.LoanId.Value, cancellationToken);
            if (loan is not null)
            {
                loan.IsFinePaid = true;
                unitOfWork.Loans.Update(loan);
            }
        }

        var payment = new FinePayment
        {
            MemberId = member.Id,
            LoanId = request.LoanId,
            Amount = request.Amount,
            Method = request.Method,
            TransactionReference = $"TXN-{Guid.NewGuid().ToString("N")[..10].ToUpperInvariant()}",
            PaidAt = DateTime.UtcNow,
            Notes = request.Notes
        };

        await unitOfWork.FinePayments.AddAsync(payment, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new FinePaymentDto(
            payment.Id,
            payment.MemberId,
            member.FullName,
            payment.LoanId,
            payment.Amount,
            payment.Method,
            payment.TransactionReference,
            payment.PaidAt,
            payment.Notes);
    }
}
