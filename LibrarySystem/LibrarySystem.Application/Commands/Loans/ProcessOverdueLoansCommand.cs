using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.Loans;

public sealed record ProcessOverdueLoansCommand() : IRequest<OverdueScanResultDto>;
