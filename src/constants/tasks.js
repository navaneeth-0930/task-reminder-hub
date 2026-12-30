export const TASK_STATUSES = ['To do', 'In progress', 'Done'];

export const TASK_PRIORITIES = ['High', 'Medium', 'Low'];

export const REMINDER_FREQUENCIES = ['Once', 'Daily', 'Weekly'];

export const REPEAT_INTERVAL_DAYS = {
  Daily: 1,
  Weekly: 7,
};

export const CARD_TINT_CLASSES = [
  'bg-rose-50 dark:bg-rose-950/40',
  'bg-sky-50 dark:bg-sky-950/40',
  'bg-amber-50 dark:bg-amber-950/30',
];

export const STATUS_PILL_CLASSES = {
  'To do': 'bg-slate-900/10 dark:bg-white/15',
  'In progress': 'bg-amber-300 text-amber-950',
  Done: 'bg-emerald-600 text-white',
};

function createSeedTask(id, title, co, due, priority, notes, tint) {
  return {
    id,
    title,
    program: 'TinkerHerHack',
    co,
    due,
    priority,
    status: 'To do',
    mine: true,
    date: '',
    remind: '',
    freq: 'Once',
    tint,
    items: notes.map((text) => ({ text, done: false })),
  };
}

export const SEED_TASKS = [
  createSeedTask(
    '1',
    'Mentor training: topics and speakers',
    'Solo',
    'Before the roadshow',
    'High',
    [
      'Guiding without writing the code',
      'Supporting first-timers',
      'Cutting project scope',
    ],
    0
  ),
  createSeedTask(
    '2',
    'Select mentors after training',
    'Maria',
    'Before pre-learning starts',
    'Medium',
    [
      'Attends the full training',
      'Explains patiently',
      'Free both hackathon days',
    ],
    1
  ),
  createSeedTask(
    '3',
    'Pre-learning: topics and speakers',
    'Maria',
    'Mid-January',
    'Medium',
    [
      'Git and GitHub',
      'Web basics',
      'AI tools',
      'Turning a problem into a small project',
    ],
    2
  ),
];

export function createEmptyTask({ mine = true, tint = 0 } = {}) {
  return {
    id: String(Date.now()),
    title: '',
    program: 'TinkerHerHack',
    co: 'Solo',
    due: '',
    priority: 'Medium',
    status: 'To do',
    mine,
    date: '',
    remind: '',
    freq: 'Once',
    tint,
    items: [],
  };
}
