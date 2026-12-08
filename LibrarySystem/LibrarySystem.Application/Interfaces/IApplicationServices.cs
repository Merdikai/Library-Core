using LibrarySystem.Domain.Entities;

namespace LibrarySystem.Application.Interfaces;

public interface ICurrentUserService
{
    int? UserId { get; }
    int? MemberId { get; }
    string? Username { get; }
    string? Role { get; }
    bool IsAuthenticated { get; }
    bool IsStaff { get; }
}

public interface IDateTimeService
{
    DateTime UtcNow { get; }
}

public interface ITokenService
{
    string GenerateAccessToken(AppUser user);
}

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string password, string passwordHash);
}

public interface IEmailService
{
    Task SendAsync(string toEmail, string subject, string htmlBody, CancellationToken cancellationToken = default);
}

public interface ICacheService
{
    Task<T?> GetAsync<T>(string key, CancellationToken cancellationToken = default);
    Task SetAsync<T>(string key, T value, TimeSpan? expiration = null, CancellationToken cancellationToken = default);
    Task RemoveAsync(string key, CancellationToken cancellationToken = default);
}
