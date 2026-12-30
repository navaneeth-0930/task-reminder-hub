import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storage';
import { SEED_TASKS, TASK_STATUSES } from '../constants/tasks';
import { androidBridge } from '../services/androidBridge';
import { parseTimestamp } from '../utils/date';
import { loadFromStorage, saveToStorage } from '../utils/storage';

/**
 * Manages task state, localStorage persistence, and native Android alarm syncing.
 */
export function useTasks() {
  const [tasks, setTasks] = useState(() =>
    loadFromStorage(STORAGE_KEYS.TASKS, SEED_TASKS)
  );

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TASKS, tasks);
  }, [tasks]);

  useEffect(() => {
    if (!androidBridge.isAvailable()) return;

    const scheduledReminders = tasks
      .filter((task) => task.remind && task.status !== 'Done')
      .map((task) => ({
        title: task.title,
        at: parseTimestamp(task.remind),
        freq: task.freq,
      }))
      .filter((item) => item.at !== null);

    androidBridge.syncAlarms(scheduledReminders);
  }, [tasks]);

  const patchTask = useCallback((id, patch) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...patch } : task))
    );
  }, []);

  const cycleTaskStatus = useCallback((id, currentStatus) => {
    const nextIndex = (TASK_STATUSES.indexOf(currentStatus) + 1) % TASK_STATUSES.length;
    patchTask(id, { status: TASK_STATUSES[nextIndex] });
  }, [patchTask]);

  const toggleChecklistItem = useCallback((taskId, itemIndex) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          items: task.items.map((item, idx) =>
            idx === itemIndex ? { ...item, done: !item.done } : item
          ),
        };
      })
    );
  }, []);

  const upsertTask = useCallback((nextTask) => {
    setTasks((prev) =>
      prev.some((task) => task.id === nextTask.id)
        ? prev.map((task) => (task.id === nextTask.id ? nextTask : task))
        : [...prev, nextTask]
    );
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  return {
    tasks,
    setTasks,
    patchTask,
    cycleTaskStatus,
    toggleChecklistItem,
    upsertTask,
    deleteTask,
  };
}
