using LibrarySystem.Domain.Enums;

namespace LibrarySystem.Domain.Entities;

public class FinePayment : BaseEntity
{
    public int MemberId { get; set; }
    public int? LoanId { get; set; }
    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; } = PaymentMethod.Card;
    public string TransactionReference { get; set; } = string.Empty;
    public DateTime PaidAt { get; set; } = DateTime.UtcNow;
    public string? Notes { get; set; }

    public Member Member { get; set; } = null!;
    public Loan? Loan { get; set; }
}
