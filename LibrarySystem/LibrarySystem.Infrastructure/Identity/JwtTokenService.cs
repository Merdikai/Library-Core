using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using LibrarySystem.Application.Interfaces;
using LibrarySystem.Domain.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace LibrarySystem.Infrastructure.Identity;

public sealed class JwtTokenService(IConfiguration configuration) : ITokenService
{
    public string GenerateAccessToken(AppUser user)
    {
        var secret = configuration["Jwt:Secret"] ?? "LibraryCore-Super-Secret-Enterprise-Key-2026-ChangeInProd!";
        var issuer = configuration["Jwt:Issuer"] ?? "LibraryCore.Api";
        var audience = configuration["Jwt:Audience"] ?? "LibraryCore.Client";

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.UniqueName, user.Username),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.Role, user.Role.ToString()),
            new("fullName", user.FullName)
        };

        if (user.MemberId.HasValue)
            claims.Add(new("memberId", user.MemberId.Value.ToString()));

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(12),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
