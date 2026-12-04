using LibrarySystem.Application.Commands.Auth;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Enums;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Auth;

public sealed class AuthHandlers(
    IUnitOfWork unitOfWork,
    IPasswordHasher passwordHasher,
    ITokenService tokenService) :
    IRequestHandler<LoginCommand, AuthResponseDto>,
    IRequestHandler<RegisterCommand, AuthResponseDto>
{
    public async Task<AuthResponseDto> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var key = request.UsernameOrEmail.Trim().ToLowerInvariant();
        var users = await unitOfWork.Users.FindAsync(
            u => u.Username.ToLower() == key || u.Email.ToLower() == key,
            cancellationToken);

        var user = users.FirstOrDefault()
            ?? throw new ForbiddenAccessException("Invalid credentials.");

        if (!passwordHasher.Verify(request.Password, user.PasswordHash))
            throw new ForbiddenAccessException("Invalid credentials.");

        user.LastLoginAt = DateTime.UtcNow;
        unitOfWork.Users.Update(user);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var token = tokenService.GenerateAccessToken(user);
        return new AuthResponseDto(
            token,
            user.Username,
            user.FullName,
            user.Email,
            user.Role,
            user.MemberId,
            DateTime.UtcNow.AddHours(12));
    }

    public async Task<AuthResponseDto> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var username = request.Username.Trim();

        if (await unitOfWork.Users.ExistsAsync(u => u.Email.ToLower() == email || u.Username.ToLower() == username.ToLower(), cancellationToken))
            throw new ConflictException("Username or email is already registered.");

        var member = new Member
        {
            MemberCode = $"LIB-{DateTime.UtcNow:yyyy}-{Random.Shared.Next(1000, 9999)}",
            FullName = request.FullName.Trim(),
            Email = email,
            Tier = MemberTier.Standard,
            Status = MemberStatus.Active,
            MaxBooksAllowed = 3,
            MembershipExpiresAt = DateTime.UtcNow.AddYears(1),
            IsActive = true
        };
        await unitOfWork.Members.AddAsync(member, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var user = new AppUser
        {
            Username = username,
            Email = email,
            FullName = request.FullName.Trim(),
            PasswordHash = passwordHasher.Hash(request.Password),
            Role = UserRole.Member,
            MemberId = member.Id,
            IsActive = true
        };
        await unitOfWork.Users.AddAsync(user, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var token = tokenService.GenerateAccessToken(user);
        return new AuthResponseDto(
            token,
            user.Username,
            user.FullName,
            user.Email,
            user.Role,
            user.MemberId,
            DateTime.UtcNow.AddHours(12));
    }
}
