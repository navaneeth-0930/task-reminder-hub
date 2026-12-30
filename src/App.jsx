import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import BottomNav from './components/BottomNav';
import FilterBar from './components/FilterBar';
import Header from './components/Header';
import InstallBanner from './components/InstallBanner';
import RemindersView from './components/RemindersView';
import TaskCard from './components/TaskCard';
import TaskEditorModal from './components/TaskEditorModal';
import { createEmptyTask } from './constants/tasks';
import { useInstallPrompt } from './hooks/useInstallPrompt';
import { useReminders } from './hooks/useReminders';
import { useTasks } from './hooks/useTasks';
import { exportTaskToCalendar } from './services/calendar';

export default function App() {
  const {
    tasks,
    setTasks,
    cycleTaskStatus,
    toggleChecklistItem,
    upsertTask,
    deleteTask,
  } = useTasks();

  const { permission, requestPermission } = useReminders(tasks, setTasks);
  const { showBanner, canPromptInstall, dismissBanner, triggerInstall } =
    useInstallPrompt();

  const [activeTab, setActiveTab] = useState('mine');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  const myTasks = useMemo(() => tasks.filter((task) => task.mine), [tasks]);
  const completedCount = useMemo(
    () => myTasks.filter((task) => task.status === 'Done').length,
    [myTasks]
  );

  const visibleTasks = useMemo(() => {
    const scoped =
      activeTab === 'mine' ? myTasks : tasks.filter((task) => !task.mine);
    return scoped.filter(
      (task) => statusFilter === 'All' || task.status === statusFilter
    );
  }, [activeTab, myTasks, tasks, statusFilter]);

  const handleAddToCalendar = (task) => {
    if (!exportTaskToCalendar(task)) {
      setEditingTask(task);
    }
  };

  const handleToggleExpand = (taskId) => {
    setExpandedTaskId((prev) => (prev === taskId ? null : taskId));
  };

  const handleSaveTask = (nextTask) => {
    upsertTask(nextTask);
    setEditingTask(null);
  };

  const handleDeleteTask = () => {
    if (!editingTask) return;
    deleteTask(editingTask.id);
    setEditingTask(null);
  };

  return (
    <div className="mx-auto max-w-md min-h-dvh px-4 pb-32 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <Header completedCount={completedCount} totalCount={myTasks.length} />

      {showBanner && (
        <InstallBanner
          canPromptInstall={canPromptInstall}
          onInstall={triggerInstall}
          onDismiss={dismissBanner}
        />
      )}

      {activeTab !== 'remind' ? (
        <>
          <FilterBar
            activeFilter={statusFilter}
            onSelectFilter={setStatusFilter}
          />
          <h2 className="font-bold mb-2">
            {activeTab === 'mine' ? 'My tasks' : 'Team tasks'}
          </h2>
          <div className="space-y-3">
            {visibleTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                isExpanded={expandedTaskId === task.id}
                onToggleExpand={handleToggleExpand}
                onCycleStatus={cycleTaskStatus}
                onToggleItem={toggleChecklistItem}
                onAddToCalendar={handleAddToCalendar}
                onEdit={setEditingTask}
              />
            ))}
            {visibleTasks.length === 0 && (
              <p className="card text-sm">
                No tasks here. Tap + to add one, or choose another filter.
              </p>
            )}
          </div>
        </>
      ) : (
        <RemindersView
          tasks={tasks}
          permission={permission}
          onRequestPermission={requestPermission}
          onEditTask={setEditingTask}
        />
      )}

      <button
        type="button"
        aria-label="Add task"
        onClick={() =>
          setEditingTask(
            createEmptyTask({
              mine: activeTab !== 'team',
              tint: tasks.length,
            })
          )
        }
        className="btn fixed bottom-24 right-4 !rounded-full !p-4 shadow-lg"
      >
        <Plus />
      </button>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {editingTask && (
        <TaskEditorModal
          task={editingTask}
          isExisting={tasks.some((task) => task.id === editingTask.id)}
          onClose={() => setEditingTask(null)}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
}
