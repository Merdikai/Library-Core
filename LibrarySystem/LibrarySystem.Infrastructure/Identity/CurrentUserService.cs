using System.Security.Claims;
using LibrarySystem.Application.Interfaces;
using Microsoft.AspNetCore.Http;

namespace LibrarySystem.Infrastructure.Identity;

public sealed class CurrentUserService(IHttpContextAccessor httpContextAccessor) : ICurrentUserService
{
    private ClaimsPrincipal? User => httpContextAccessor.HttpContext?.User;

    public int? UserId => int.TryParse(User?.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;
    public int? MemberId => int.TryParse(User?.FindFirstValue("memberId"), out var id) ? id : null;
    public string? Username => User?.Identity?.Name ?? User?.FindFirstValue("unique_name");
    public string? Role => User?.FindFirstValue(ClaimTypes.Role);
    public bool IsAuthenticated => User?.Identity?.IsAuthenticated ?? false;
    public bool IsStaff => string.Equals(Role, "Admin", StringComparison.OrdinalIgnoreCase)
                        || string.Equals(Role, "Librarian", StringComparison.OrdinalIgnoreCase);
}
