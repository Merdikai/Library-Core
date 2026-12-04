using System.Net;
using System.Text.Json;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Domain.Exceptions;

namespace LibrarySystem.Api.Middlewares;

public sealed class GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        logger.LogError(exception, "Unhandled exception on {Method} {Path}", context.Request.Method, context.Request.Path);

        var (statusCode, errorCode, message, details) = exception switch
        {
            ValidationException ve => (HttpStatusCode.BadRequest, ve.ErrorCode, ve.Message, (object?)ve.Failures),
            ApplicationExceptionBase ae => ((HttpStatusCode)ae.StatusCode, ae.ErrorCode, ae.Message, null),
            DomainException de => (HttpStatusCode.UnprocessableEntity, de.Code, de.Message, null),
            _ => (HttpStatusCode.InternalServerError, "INTERNAL_ERROR", "An unexpected server error occurred.", null)
        };

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        var payload = JsonSerializer.Serialize(new
        {
            status = (int)statusCode,
            errorCode,
            message,
            details,
            traceId = context.TraceIdentifier,
            timestamp = DateTime.UtcNow
        });

        await context.Response.WriteAsync(payload);
    }
}
