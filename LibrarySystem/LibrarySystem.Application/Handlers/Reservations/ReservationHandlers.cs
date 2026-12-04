using AutoMapper;
using LibrarySystem.Application.Commands.Reservations;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Queries.Operations;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Reservations;

public sealed class ReservationHandlers(IUnitOfWork unitOfWork, IMapper mapper) :
    IRequestHandler<GetReservationsQuery, IReadOnlyList<ReservationDto>>,
    IRequestHandler<CreateReservationCommand, ReservationDto>,
    IRequestHandler<CancelReservationCommand, ReservationDto>,
    IRequestHandler<FulfillReservationCommand, LoanDto>
{
    public async Task<IReadOnlyList<ReservationDto>> Handle(GetReservationsQuery request, CancellationToken cancellationToken)
    {
        IReadOnlyList<Reservation> items;
        if (request.BookId.HasValue)
            items = await unitOfWork.Reservations.GetByBookQueueAsync(request.BookId.Value, cancellationToken);
        else if (request.MemberId.HasValue)
            items = await unitOfWork.Reservations.GetByMemberAsync(request.MemberId.Value, cancellationToken);
        else
            items = await unitOfWork.Reservations.GetAllAsync(cancellationToken);

        return mapper.Map<IReadOnlyList<ReservationDto>>(items);
    }

    public async Task<ReservationDto> Handle(CreateReservationCommand request, CancellationToken cancellationToken)
    {
        var book = await unitOfWork.Books.GetByIdAsync(request.BookId, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.BookId);

        var member = await unitOfWork.Members.GetByIdAsync(request.MemberId, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.MemberId);

        var position = await unitOfWork.Reservations.GetNextQueuePositionAsync(book.Id, cancellationToken);
        var reservation = new Reservation
        {
            BookId = book.Id,
            MemberId = member.Id,
            BranchId = request.BranchId ?? book.BranchId,
            ReservedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(5),
            QueuePosition = position,
            Status = book.AvailableCopies > 0 ? ReservationStatus.ReadyForPickup : ReservationStatus.Pending,
            Notes = request.Notes
        };

        await unitOfWork.Reservations.AddAsync(reservation, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new ReservationDto(
            reservation.Id,
            book.Id,
            book.Title,
            book.ISBN,
            member.Id,
            member.FullName,
            member.MemberCode,
            reservation.BranchId,
            null,
            reservation.ReservedAt,
            reservation.ExpiresAt,
            reservation.QueuePosition,
            reservation.Status,
            reservation.Notes);
    }

    public async Task<ReservationDto> Handle(CancelReservationCommand request, CancellationToken cancellationToken)
    {
        var reservation = await unitOfWork.Reservations.GetByIdAsync(request.ReservationId, cancellationToken)
            ?? throw new NotFoundException(nameof(Reservation), request.ReservationId);

        reservation.Status = ReservationStatus.Cancelled;
        reservation.UpdatedAt = DateTime.UtcNow;
        unitOfWork.Reservations.Update(reservation);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return mapper.Map<ReservationDto>(reservation);
    }

    public async Task<LoanDto> Handle(FulfillReservationCommand request, CancellationToken cancellationToken)
    {
        var reservation = await unitOfWork.Reservations.GetByIdAsync(request.ReservationId, cancellationToken)
            ?? throw new NotFoundException(nameof(Reservation), request.ReservationId);

        reservation.Status = ReservationStatus.Fulfilled;
        reservation.UpdatedAt = DateTime.UtcNow;
        unitOfWork.Reservations.Update(reservation);

        var book = await unitOfWork.Books.GetWithDetailsAsync(reservation.BookId, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), reservation.BookId);

        if (book.AvailableCopies > 0)
            book.AvailableCopies--;

        var loan = new Loan
        {
            BookId = reservation.BookId,
            MemberId = reservation.MemberId,
            BranchId = reservation.BranchId,
            BorrowedAt = DateTime.UtcNow,
            DueAt = DateTime.UtcNow.AddDays(14),
            Status = LoanStatus.Active
        };

        await unitOfWork.Loans.AddAsync(loan, cancellationToken);
        unitOfWork.Books.Update(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var created = await unitOfWork.Loans.GetWithDetailsAsync(loan.Id, cancellationToken);
        return mapper.Map<LoanDto>(created);
    }
}
