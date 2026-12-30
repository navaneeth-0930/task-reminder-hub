import { useCallback, useEffect, useState } from 'react';
import { androidBridge } from '../services/androidBridge';
import {
  getInitialNotificationPermission,
  requestAndTestNotifications,
  showNotification,
} from '../services/notifications';
import { getNextReminderTime, parseTimestamp } from '../utils/date';

const POLL_INTERVAL_MS = 20_000;

/**
 * Manages notification permission state, Android permission callbacks, and web reminder polling.
 */
export function useReminders(tasks, setTasks) {
  const [permission, setPermission] = useState(getInitialNotificationPermission);

  useEffect(() => {
    window.onPerm = () => {
      setPermission(
        androidBridge.areNotificationsEnabled() ? 'granted' : 'denied'
      );
    };
    return () => {
      delete window.onPerm;
    };
  }, []);

  // Fires due reminders while the web app is running; missed ones fire on next open.
  useEffect(() => {
    const checkDueReminders = async () => {
      const now = Date.now();
      for (const task of tasks) {
        const dueAt = task.next ?? parseTimestamp(task.remind);
        if (task.status === 'Done' || !dueAt || dueAt > now) {
          continue;
        }
        const delivered = await showNotification(
          task.title,
          `${task.program}: ${task.due || 'reminder'}`,
          task.id
        );
        if (delivered) {
          const nextTime =
            getNextReminderTime(task.remind, task.freq) ?? Number.MAX_SAFE_INTEGER;
          setTasks((prev) =>
            prev.map((item) =>
              item.id === task.id ? { ...item, next: nextTime } : item
            )
          );
        }
      }
    };

    checkDueReminders();
    const intervalId = setInterval(checkDueReminders, POLL_INTERVAL_MS);
    document.addEventListener('visibilitychange', checkDueReminders);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', checkDueReminders);
    };
  }, [tasks, permission, setTasks]);

  const requestPermission = useCallback(async () => {
    const result = await requestAndTestNotifications();
    if (result !== null) {
      setPermission(result);
    }
  }, []);

  return { permission, requestPermission };
}
