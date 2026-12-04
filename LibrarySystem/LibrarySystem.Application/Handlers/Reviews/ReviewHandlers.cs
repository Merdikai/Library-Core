using AutoMapper;
using LibrarySystem.Application.Commands.Reviews;
using LibrarySystem.Application.DTOs;
using LibrarySystem.Application.Exceptions;
using LibrarySystem.Application.Queries.Operations;
using LibrarySystem.Domain.Aggregates;
using LibrarySystem.Domain.Entities;
using LibrarySystem.Domain.Interfaces;
using MediatR;

namespace LibrarySystem.Application.Handlers.Reviews;

public sealed class ReviewHandlers(IUnitOfWork unitOfWork, IMapper mapper) :
    IRequestHandler<GetBookReviewsQuery, IReadOnlyList<BookReviewDto>>,
    IRequestHandler<AddBookReviewCommand, BookReviewDto>,
    IRequestHandler<MarkReviewHelpfulCommand, BookReviewDto>
{
    public async Task<IReadOnlyList<BookReviewDto>> Handle(GetBookReviewsQuery request, CancellationToken cancellationToken)
    {
        var reviews = await unitOfWork.Reviews.GetByBookIdAsync(request.BookId, cancellationToken);
        return mapper.Map<IReadOnlyList<BookReviewDto>>(reviews);
    }

    public async Task<BookReviewDto> Handle(AddBookReviewCommand request, CancellationToken cancellationToken)
    {
        var book = await unitOfWork.Books.GetWithDetailsAsync(request.BookId, cancellationToken)
            ?? throw new NotFoundException(nameof(Book), request.BookId);

        var member = await unitOfWork.Members.GetByIdAsync(request.MemberId, cancellationToken)
            ?? throw new NotFoundException(nameof(Member), request.MemberId);

        var review = new BookReview
        {
            BookId = book.Id,
            MemberId = member.Id,
            Rating = request.Rating,
            Title = request.Title.Trim(),
            Comment = request.Comment.Trim(),
            IsVerifiedBorrower = await unitOfWork.Loans.ExistsAsync(
                l => l.BookId == book.Id && l.MemberId == member.Id, cancellationToken)
        };

        await unitOfWork.Reviews.AddAsync(review, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var allReviews = await unitOfWork.Reviews.GetByBookIdAsync(book.Id, cancellationToken);
        new BookCatalogAggregate(book).RecalculateRating(allReviews);
        unitOfWork.Books.Update(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new BookReviewDto(
            review.Id,
            review.BookId,
            review.MemberId,
            member.FullName,
            review.Rating,
            review.Title,
            review.Comment,
            review.IsVerifiedBorrower,
            review.HelpfulCount,
            review.CreatedAt);
    }

    public async Task<BookReviewDto> Handle(MarkReviewHelpfulCommand request, CancellationToken cancellationToken)
    {
        var review = await unitOfWork.Reviews.GetByIdAsync(request.ReviewId, cancellationToken)
            ?? throw new NotFoundException(nameof(BookReview), request.ReviewId);

        review.HelpfulCount++;
        unitOfWork.Reviews.Update(review);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return mapper.Map<BookReviewDto>(review);
    }
}
