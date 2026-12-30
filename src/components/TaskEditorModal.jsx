import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  REMINDER_FREQUENCIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../constants/tasks';

function FormField({ label, children }) {
  return (
    <label className="block text-xs font-medium flex-1 min-w-0">
      {label}
      {children}
    </label>
  );
}

export default function TaskEditorModal({
  task,
  isExisting,
  onClose,
  onSave,
  onDelete,
}) {
  const [draft, setDraft] = useState(task);
  const [checklistText, setChecklistText] = useState(
    task.items.map((item) => item.text).join('\n')
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  const updateField = (key) => (event) => {
    setDraft((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!draft.title.trim()) return;

    const scheduleChanged =
      draft.remind !== task.remind || draft.freq !== task.freq;

    const items = checklistText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text) => ({
        text,
        done: Boolean(task.items.find((item) => item.text === text)?.done),
      }));

    onSave({
      ...draft,
      title: draft.title.trim(),
      next: scheduleChanged ? undefined : draft.next,
      items,
    });
  };

  return (
    <div
      className="fixed inset-0 z-10 bg-black/50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-editor-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-white dark:bg-[#1d1b2c] p-5 space-y-3"
      >
        <div className="flex justify-between items-center">
          <h2 id="task-editor-title" className="font-bold text-lg">
            {isExisting ? 'Edit task' : 'New task'}
          </h2>
          <button type="button" aria-label="Close" onClick={onClose}>
            <X />
          </button>
        </div>

        <FormField label="Title">
          <input
            className="field"
            value={draft.title}
            onChange={updateField('title')}
            required
          />
        </FormField>

        <div className="flex gap-2">
          <FormField label="Program">
            <input
              className="field"
              value={draft.program}
              onChange={updateField('program')}
            />
          </FormField>
          <FormField label="Co-Lead">
            <input
              className="field"
              value={draft.co}
              onChange={updateField('co')}
            />
          </FormField>
        </div>

        <div className="flex gap-2">
          <FormField label="Deadline label">
            <input
              className="field"
              value={draft.due}
              onChange={updateField('due')}
            />
          </FormField>
          <FormField label="Priority">
            <select
              className="field"
              value={draft.priority}
              onChange={updateField('priority')}
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Due date">
          <input
            type="datetime-local"
            className="field"
            value={draft.date}
            onChange={updateField('date')}
          />
        </FormField>

        <FormField label="Reminder time">
          <input
            type="datetime-local"
            className="field"
            value={draft.remind}
            onChange={updateField('remind')}
          />
        </FormField>

        <div className="flex gap-2">
          <FormField label="Repeat">
            <select
              className="field"
              value={draft.freq}
              onChange={updateField('freq')}
            >
              {REMINDER_FREQUENCIES.map((freq) => (
                <option key={freq} value={freq}>
                  {freq}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Status">
            <select
              className="field"
              value={draft.status}
              onChange={updateField('status')}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Checklist, one item per line">
          <textarea
            rows="4"
            className="field"
            value={checklistText}
            onChange={(event) => setChecklistText(event.target.value)}
          />
        </FormField>

        <label className="flex gap-2 items-center text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={draft.mine}
            onChange={(event) =>
              setDraft((prev) => ({ ...prev, mine: event.target.checked }))
            }
          />
          This is my task
        </label>

        <button
          type="submit"
          className="btn w-full disabled:opacity-40"
          disabled={!draft.title.trim()}
        >
          {isExisting ? 'Save task' : 'Create task'}
        </button>

        {isExisting && (
          <button
            type="button"
            onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
            className="w-full flex gap-2 justify-center items-center text-rose-600 text-sm py-2"
          >
            <Trash2 size={16} />
            {confirmDelete ? 'Tap again to delete' : 'Delete task'}
          </button>
        )}
      </form>
    </div>
  );
}
