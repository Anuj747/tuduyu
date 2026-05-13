import { useEffect } from 'react';
import type { Task } from '@/types';
import type { Notification } from './useNotifications';

export function useDeadlineReminders(
  tasks: Task[],
  notifications: Notification[],
  addNotification: (title: string, message: string, type?: 'task' | 'reminder' | 'system') => void
) {
  useEffect(() => {
    if (!tasks || !tasks.length) return;

    const checkDeadlines = () => {
      const now = Date.now();
      const oneHourMs = 60 * 60 * 1000;

      tasks.forEach(task => {
        if (task.completed) return;

        const timeUntilDue = new Date(task.deadline).getTime() - now;

        // If the task is due in exactly 1 hour or less (but not overdue/in the past)
        if (timeUntilDue > 0 && timeUntilDue <= oneHourMs) {
          const title = 'Upcoming Deadline ⏰';
          const message = `"${task.title}" is due in less than an hour!`;

          // Avoid spamming: Check if this specific reminder was already generated
          const alreadyNotified = notifications.some(n => n.message === message);

          if (!alreadyNotified) {
            addNotification(title, message, 'reminder');
          }
        }
      });
    };

    checkDeadlines(); // Check immediately on mount
    const interval = setInterval(checkDeadlines, 60 * 1000); // Re-check every 60 seconds

    return () => clearInterval(interval);
  }, [tasks, notifications, addNotification]);
}