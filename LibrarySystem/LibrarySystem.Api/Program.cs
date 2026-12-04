using System.Text;
using LibrarySystem.Api.Filters;
using LibrarySystem.Api.Mappings;
using LibrarySystem.Api.Middlewares;
using LibrarySystem.Application;
using LibrarySystem.Infrastructure;
using LibrarySystem.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddApplicationLayer();
builder.Services.AddInfrastructureLayer(builder.Configuration);
builder.Services.AddAutoMapper(cfg => cfg.AddProfile<ApiMappingProfile>());

builder.Services.AddControllers(options =>
{
    options.Filters.Add<ApiPerformanceFilter>();
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "LibraryCore Enterprise API",
        Version = "v1",
        Description = "Clean Architecture Library Management API powered by MediatR, AutoMapper, FluentValidation, and EF Core."
    });
});

var jwtSecret = builder.Configuration["Jwt:Secret"] ?? "LibraryCore-Super-Secret-Enterprise-Key-2026-ChangeInProd!";
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "LibraryCore.Api",
            ValidAudience = builder.Configuration["Jwt:Audience"] ?? "LibraryCore.Client",
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
        };
    });

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

var app = builder.Build();

app.UseMiddleware<CorrelationIdMiddleware>();
app.UseMiddleware<GlobalExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
    await context.Database.MigrateAsync();
    await DataSeeder.SeedAsync(context);
}

app.MapControllers();
app.MapGet("/api/health", () => Results.Ok(new { status = "healthy", service = "LibraryCore.Api", utc = DateTime.UtcNow }));

app.Run();

public partial class Program;
