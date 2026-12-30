import { androidBridge } from '../services/androidBridge';
import { formatDateTime } from '../utils/date';

const PERMISSION_LABELS = {
  granted: 'on',
  denied: 'blocked in browser settings',
  unsupported: 'install the app first',
  default: 'off',
};

export default function RemindersView({
  tasks,
  permission,
  onRequestPermission,
  onEditTask,
}) {
  const isAndroid = androidBridge.isAvailable();
  const statusLabel = PERMISSION_LABELS[permission] ?? 'off';

  return (
    <section className="space-y-3 mt-3">
      <div className="card space-y-2 text-sm">
        <h2 className="font-bold text-base">Notifications: {statusLabel}</h2>
        <p>
          {isAndroid
            ? 'Reminders arrive even when the app is closed.'
            : 'Phone notifications arrive only while the app is running. Add important tasks to your calendar too.'}
        </p>
        <button
          type="button"
          className="btn w-full"
          onClick={onRequestPermission}
        >
          Allow and send a test
        </button>
      </div>

      {tasks.map((task) => (
        <div
          key={task.id}
          className="card flex justify-between items-center gap-3"
        >
          <div>
            <p className="font-semibold text-sm">{task.title}</p>
            <p className="text-xs opacity-70">
              {task.remind
                ? `${formatDateTime(task.remind)}, ${task.freq.toLowerCase()}`
                : 'No reminder set'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEditTask(task)}
            className="text-sm font-semibold text-[#5b54e8] dark:text-indigo-300 shrink-0"
          >
            {task.remind ? 'Change' : 'Set time'}
          </button>
        </div>
      ))}
    </section>
  );
}
