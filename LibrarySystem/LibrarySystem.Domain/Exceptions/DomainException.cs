namespace LibrarySystem.Domain.Exceptions;

public class DomainException : Exception
{
    public string Code { get; }

    public DomainException(string message, string code = "DOMAIN_ERROR")
        : base(message)
    {
        Code = code;
    }
}

public class InvalidIsbnException : DomainException
{
    public InvalidIsbnException(string message) : base(message, "INVALID_ISBN") { }
}

public class InsufficientCopiesException : DomainException
{
    public InsufficientCopiesException(string bookTitle)
        : base($"No available copies remain for '{bookTitle}'.", "INSUFFICIENT_COPIES") { }
}

public class MemberSuspendedException : DomainException
{
    public MemberSuspendedException(int memberId)
        : base($"Member #{memberId} is currently suspended and cannot borrow items.", "MEMBER_SUSPENDED") { }
}

public class MaxLoansExceededException : DomainException
{
    public MaxLoansExceededException(int maxAllowed)
        : base($"Member has reached the maximum concurrent loan limit of {maxAllowed}.", "MAX_LOANS_EXCEEDED") { }
}
