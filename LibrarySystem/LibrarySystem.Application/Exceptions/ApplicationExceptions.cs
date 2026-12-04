namespace LibrarySystem.Application.Exceptions;

public class ApplicationExceptionBase : Exception
{
    public int StatusCode { get; }
    public string ErrorCode { get; }

    protected ApplicationExceptionBase(string message, int statusCode, string errorCode)
        : base(message)
    {
        StatusCode = statusCode;
        ErrorCode = errorCode;
    }
}

public sealed class NotFoundException : ApplicationExceptionBase
{
    public NotFoundException(string entityName, object key)
        : base($"{entityName} with identifier '{key}' was not found.", 404, "NOT_FOUND") { }
}

public sealed class ConflictException : ApplicationExceptionBase
{
    public ConflictException(string message)
        : base(message, 409, "CONFLICT") { }
}

public sealed class ForbiddenAccessException : ApplicationExceptionBase
{
    public ForbiddenAccessException(string message = "You do not have permission to perform this action.")
        : base(message, 403, "FORBIDDEN") { }
}

public sealed class ValidationException : ApplicationExceptionBase
{
    public IDictionary<string, string[]> Failures { get; }

    public ValidationException(IDictionary<string, string[]> failures)
        : base("One or more validation failures occurred.", 400, "VALIDATION_FAILED")
    {
        Failures = failures;
    }
}
