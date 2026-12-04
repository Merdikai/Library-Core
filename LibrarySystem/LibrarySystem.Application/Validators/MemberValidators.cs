using FluentValidation;
using LibrarySystem.Application.Commands.Members;

namespace LibrarySystem.Application.Validators;

public sealed class CreateMemberCommandValidator : AbstractValidator<CreateMemberCommand>
{
    public CreateMemberCommandValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().MinimumLength(2).MaximumLength(150);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(180);
    }
}

public sealed class PayFineCommandValidator : AbstractValidator<PayFineCommand>
{
    public PayFineCommandValidator()
    {
        RuleFor(x => x.MemberId).GreaterThan(0);
        RuleFor(x => x.Amount).GreaterThan(0m).LessThanOrEqualTo(10000m);
    }
}
