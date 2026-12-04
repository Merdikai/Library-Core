namespace LibrarySystem.Domain.Enums;

public enum PaymentMethod
{
    Cash = 1,
    Card = 2,
    MobileTransfer = 3,
    Waived = 4
}

public enum UserRole
{
    Member = 1,
    Librarian = 2,
    Admin = 3
}

public enum NotificationType
{
    DueSoon = 1,
    OverdueAlert = 2,
    ReservationReady = 3,
    FineAssessed = 4,
    SystemAnnouncement = 5
}
