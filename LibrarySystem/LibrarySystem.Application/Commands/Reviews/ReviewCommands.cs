using LibrarySystem.Application.DTOs;
using MediatR;

namespace LibrarySystem.Application.Commands.Reviews;

public sealed record AddBookReviewCommand(
    int BookId,
    int MemberId,
    int Rating,
    string Title,
    string Comment
) : IRequest<BookReviewDto>;

public sealed record MarkReviewHelpfulCommand(int ReviewId) : IRequest<BookReviewDto>;
