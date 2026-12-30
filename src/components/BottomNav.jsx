import { Bell, ListTodo, Users } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'mine', label: 'My Tasks', Icon: ListTodo },
  { id: 'remind', label: 'Reminders', Icon: Bell },
  { id: 'team', label: 'All Team', Icon: Users },
];

export default function BottomNav({ activeTab, onSelectTab }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white dark:bg-[#1d1b2c] shadow-[0_-4px_20px_#0001] pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-md grid grid-cols-3">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`py-3 grid justify-items-center text-xs gap-1 ${
                isActive
                  ? 'text-[#5b54e8] dark:text-indigo-300 font-bold'
                  : 'opacity-60'
              }`}
            >
              <Icon size={22} />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
