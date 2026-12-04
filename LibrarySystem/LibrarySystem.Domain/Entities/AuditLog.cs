namespace LibrarySystem.Domain.Entities;

public class AuditLog : BaseEntity
{
    public string EntityName { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string PerformedBy { get; set; } = "System";
    public string? Details { get; set; }
    public string? CorrelationId { get; set; }
}
