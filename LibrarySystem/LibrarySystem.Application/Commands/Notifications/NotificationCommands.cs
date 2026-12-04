using MediatR;

namespace LibrarySystem.Application.Commands.Notifications;

public sealed record MarkNotificationReadCommand(int NotificationId) : IRequest<bool>;
public sealed record MarkAllNotificationsReadCommand(int MemberId) : IRequest<int>;
