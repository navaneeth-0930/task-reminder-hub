function formatIcsDate(isoString) {
  return isoString.replace(/[-:]/g, '').slice(0, 13) + '00';
}

function escapeIcsText(text) {
  return String(text ?? '')
    .replace(/[\\;,]/g, '\\$&')
    .replace(/\n/g, '\\n');
}

/**
 * Builds an RFC 5545 VCALENDAR string for a task reminder.
 */
export function buildIcsContent(task, dateTimeString) {
  const checklist = (task.items ?? []).map((item) => `- ${item.text}`).join('\n');
  const description = [
    `${task.program} | Co-lead: ${task.co}`,
    checklist,
  ]
    .filter(Boolean)
    .join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TaskHub//EN',
    'BEGIN:VEVENT',
    `UID:${task.id}@taskhub`,
    `DTSTAMP:${formatIcsDate(new Date().toISOString())}Z`,
    `DTSTART:${formatIcsDate(dateTimeString)}`,
    'DURATION:PT30M',
    `SUMMARY:${escapeIcsText(task.title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    task.freq !== 'Once' ? `RRULE:FREQ=${task.freq.toUpperCase()}` : null,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(task.title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  return lines.join('\r\n');
}

/**
 * Triggers a browser download of a `.ics` calendar file.
 */
export function triggerIcsDownload(content, filename = 'task-reminder.ics') {
  const blob = new Blob([content], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
