using FluentValidation;
using LibrarySystem.Application.Commands.Loans;
using LibrarySystem.Application.Commands.Reservations;
using LibrarySystem.Application.Commands.Reviews;

namespace LibrarySystem.Application.Validators;

public sealed class BorrowBookCommandValidator : AbstractValidator<BorrowBookCommand>
{
    public BorrowBookCommandValidator()
    {
        RuleFor(x => x.MemberId).GreaterThan(0);
        RuleFor(x => x.BookId).GreaterThan(0);
        RuleFor(x => x.LoanDays).InclusiveBetween(1, 60).When(x => x.LoanDays.HasValue);
    }
}

public sealed class CreateReservationCommandValidator : AbstractValidator<CreateReservationCommand>
{
    public CreateReservationCommandValidator()
    {
        RuleFor(x => x.BookId).GreaterThan(0);
        RuleFor(x => x.MemberId).GreaterThan(0);
    }
}

public sealed class AddBookReviewCommandValidator : AbstractValidator<AddBookReviewCommand>
{
    public AddBookReviewCommandValidator()
    {
        RuleFor(x => x.BookId).GreaterThan(0);
        RuleFor(x => x.MemberId).GreaterThan(0);
        RuleFor(x => x.Rating).InclusiveBetween(1, 5);
        RuleFor(x => x.Title).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Comment).NotEmpty().MaximumLength(2000);
    }
}
