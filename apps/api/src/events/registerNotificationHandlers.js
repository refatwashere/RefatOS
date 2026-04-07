export function registerNotificationHandlers({ eventBus, dataStore }) {
  eventBus.onEvent('lesson.plan.created', ({ item }) => {
    dataStore.create('notifications', {
      userId: 'users-1',
      type: 'lesson',
      title: 'Lesson plan saved',
      message: `Lesson "${item.topic}" is ready and linked reminders can now be tracked.`,
      status: 'unread',
      linkedTo: item.id,
      scheduledFor: new Date().toISOString(),
      readAt: null
    });
  });

  eventBus.onEvent('reminder.created', ({ item }) => {
    dataStore.create('notifications', {
      userId: 'users-1',
      type: 'reminder',
      title: 'Reminder created',
      message: `${item.title} is now on your task list.`,
      status: 'unread',
      linkedTo: item.id,
      scheduledFor: item.dueAt,
      readAt: null
    });
  });

  eventBus.onEvent('schedule.created', ({ item }) => {
    dataStore.create('notifications', {
      userId: 'users-1',
      type: 'schedule',
      title: 'Class scheduled',
      message: `${item.subject} for ${item.className} has been added to the calendar.`,
      status: 'unread',
      linkedTo: item.id,
      scheduledFor: item.startsAt,
      readAt: null
    });
  });
}
