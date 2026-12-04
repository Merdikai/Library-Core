using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.Auth;

public sealed record LoginCommand(string UsernameOrEmail, string Password) : IRequest<AuthResponseDto>;

public sealed record RegisterCommand(
    string Username,
    string Email,
    string Password,
    string FullName
) : IRequest<AuthResponseDto>;
