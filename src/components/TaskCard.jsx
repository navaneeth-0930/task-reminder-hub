import { CalendarPlus, ChevronDown, Pencil } from 'lucide-react';
import { CARD_TINT_CLASSES, STATUS_PILL_CLASSES } from '../constants/tasks';
import { formatDateTime } from '../utils/date';

export default function TaskCard({
  task,
  isExpanded,
  onToggleExpand,
  onCycleStatus,
  onToggleItem,
  onAddToCalendar,
  onEdit,
}) {
  const tintClass = CARD_TINT_CLASSES[task.tint % CARD_TINT_CLASSES.length];
  const statusClass = STATUS_PILL_CLASSES[task.status] ?? STATUS_PILL_CLASSES['To do'];
  const coLeadLabel =
    task.co === 'Solo' ? 'solo' : `with ${task.co || 'no co-lead'}`;

  return (
    <article className={`rounded-3xl p-4 ${tintClass}`}>
      <div className="flex justify-between gap-2 text-xs">
        <span className="opacity-70">
          {task.program}, {coLeadLabel}
        </span>
        <button
          type="button"
          onClick={() => onCycleStatus(task.id, task.status)}
          className={`shrink-0 rounded-full px-3 py-1.5 font-semibold active:scale-90 transition ${statusClass}`}
        >
          {task.status}
        </button>
      </div>

      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => onToggleExpand(task.id)}
        className="flex w-full justify-between items-center gap-2 text-left py-2"
      >
        <h3 className="font-semibold text-lg leading-snug">{task.title}</h3>
        <ChevronDown
          className={`shrink-0 transition ${isExpanded ? 'rotate-180' : ''}`}
        />
      </button>

      <p className="text-sm opacity-70">
        {task.due || 'No deadline'}{' '}
        {task.priority === 'High' && (
          <b className="text-rose-600 dark:text-rose-400">(high priority)</b>
        )}
      </p>

      {(task.date || task.remind) && (
        <p className="text-xs mt-1 opacity-70">
          {task.date && `Due ${formatDateTime(task.date)}`}{' '}
          {task.remind &&
            `Reminder ${formatDateTime(task.remind)}, ${task.freq.toLowerCase()}`}
        </p>
      )}

      {isExpanded && task.items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {task.items.map((item, index) => (
            <li key={`${task.id}-item-${index}`}>
              <label className="flex gap-3 items-center rounded-2xl bg-white/80 dark:bg-white/5 p-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  className="size-5 accent-[#5b54e8]"
                  checked={item.done}
                  onChange={() => onToggleItem(task.id, index)}
                />
                <span className={item.done ? 'line-through opacity-50' : ''}>
                  {item.text}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2 mt-3 text-sm">
        <button
          type="button"
          onClick={() => onAddToCalendar(task)}
          className="flex-1 flex gap-2 justify-center items-center rounded-xl bg-white dark:bg-white/10 py-2.5"
        >
          <CalendarPlus size={16} />
          Add to Phone Calendar (.ics)
        </button>
        <button
          type="button"
          aria-label="Edit task"
          onClick={() => onEdit(task)}
          className="rounded-xl bg-white dark:bg-white/10 px-3"
        >
          <Pencil size={16} />
        </button>
      </div>
    </article>
  );
}
