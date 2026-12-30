import { REPEAT_INTERVAL_DAYS } from '../constants/tasks';

/**
 * Formats an ISO / datetime-local string into a compact localized date-time label.
 */
export function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Parses a date string into epoch milliseconds, returning null if invalid.
 */
export function parseTimestamp(value) {
  if (!value) return null;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? null : timestamp;
}

/**
 * Computes the next repeating reminder timestamp strictly after `now`.
 */
export function getNextReminderTime(isoString, frequency, now = Date.now()) {
  const stepDays = REPEAT_INTERVAL_DAYS[frequency];
  if (!stepDays) return null;

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;

  while (date.getTime() <= now) {
    date.setDate(date.getDate() + stepDays);
  }
  return date.getTime();
}
