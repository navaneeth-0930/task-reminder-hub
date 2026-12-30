import { parseTimestamp } from '../utils/date';
import { buildIcsContent, triggerIcsDownload } from '../utils/ics';
import { androidBridge } from './androidBridge';

/**
 * Exports a task to the native Android Calendar app or downloads an `.ics` file on Web.
 * Returns `false` if the task has no valid due date or reminder time.
 */
export function exportTaskToCalendar(task) {
  const dateTimeString = task.remind || task.date;
  const timestamp = parseTimestamp(dateTimeString);
  if (timestamp === null) {
    return false;
  }

  if (androidBridge.isAvailable()) {
    return androidBridge.addCalendarEvent({
      title: task.title,
      description: `${task.program} | Co-lead: ${task.co}`,
      timestamp,
      frequency: task.freq,
    });
  }

  const icsContent = buildIcsContent(task, dateTimeString);
  triggerIcsDownload(icsContent);
  return true;
}
