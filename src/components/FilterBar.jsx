import { TASK_STATUSES } from '../constants/tasks';

const FILTER_OPTIONS = ['All', ...TASK_STATUSES];

export default function FilterBar({ activeFilter, onSelectFilter }) {
  return (
    <div className="flex gap-2 overflow-x-auto py-3" role="tablist">
      {FILTER_OPTIONS.map((filter) => {
        const isActive = activeFilter === filter;
        return (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelectFilter(filter)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-[#5b54e8] text-white'
                : 'bg-white dark:bg-white/10'
            }`}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
}
