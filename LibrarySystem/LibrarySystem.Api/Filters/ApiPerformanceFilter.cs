using System.Diagnostics;
using Microsoft.AspNetCore.Mvc.Filters;

namespace LibrarySystem.Api.Filters;

public sealed class ApiPerformanceFilter(ILogger<ApiPerformanceFilter> logger) : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
    {
        var sw = Stopwatch.StartNew();
        var resultContext = await next();
        sw.Stop();

        var action = context.ActionDescriptor.DisplayName;
        if (resultContext.HttpContext.Response.Headers is IHeaderDictionary headers)
            headers["X-Response-Time-Ms"] = sw.ElapsedMilliseconds.ToString();

        if (sw.ElapsedMilliseconds > 400)
            logger.LogWarning("Slow API endpoint {Action} completed in {ElapsedMs}ms", action, sw.ElapsedMilliseconds);
    }
}
