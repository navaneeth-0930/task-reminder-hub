export default function Header({ completedCount, totalCount }) {
  const percentage = totalCount ? (completedCount / totalCount) * 100 : 0;

  return (
    <header className="card flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold">Hi Navaneeth</h1>
        <p className="text-sm opacity-70">
          {completedCount}/{totalCount} Completed
        </p>
      </div>
      <div
        className="size-20 rounded-full grid place-items-center"
        style={{
          background: `conic-gradient(#5b54e8 ${percentage}%, #f9a8d4 0 ${percentage + 8}%, #bae6fd 0)`,
        }}
        aria-label={`${Math.round(percentage)}% of my tasks completed`}
      >
        <div className="size-14 rounded-full bg-white dark:bg-[#1d1b2c] grid place-items-center font-bold">
          {Math.round(percentage)}%
        </div>
      </div>
    </header>
  );
}
