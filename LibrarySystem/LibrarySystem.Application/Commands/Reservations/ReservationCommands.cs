using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.Reservations;

public sealed record CreateReservationCommand(
    int BookId,
    int MemberId,
    int? BranchId,
    string? Notes
) : IRequest<ReservationDto>;

public sealed record CancelReservationCommand(int ReservationId) : IRequest<ReservationDto>;

public sealed record FulfillReservationCommand(int ReservationId) : IRequest<LoanDto>;
