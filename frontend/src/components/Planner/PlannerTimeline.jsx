import { Trash2, Clock } from 'lucide-react';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

function formatTime(h) {
  const hh = h % 12 || 12;
  const ampm = h < 12 ? 'AM' : 'PM';
  return `${hh}:00 ${ampm}`;
}

export default function PlannerTimeline({ items = [], onDelete }) {
  const byHour = HOURS.reduce((acc, h) => {
    acc[h] = [];
    return acc;
  }, {});

  items.forEach((item) => {
    const start = item.startTime ? new Date(`2000-01-01T${item.startTime}`).getHours() : 0;
    const end = item.endTime ? new Date(`2000-01-01T${item.endTime}`).getHours() : start + 1;
    const hour = Math.min(start, 23);
    if (!byHour[hour]) byHour[hour] = [];
    byHour[hour].push({ ...item, span: Math.max(1, end - start) });
  });

  return (
    <div className=" rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <h3 className="font-semibold text-slate-900 dark:text-slate-100">Today&apos;s Schedule</h3>
      </div>
      <div className="max-h-[400px] overflow-y-auto">
        {HOURS.map((h) => {
          const list = byHour[h] ?? [];
          return (
            <div
              key={h}
              className="flex border-b border-slate-100 last:border-0 dark:border-slate-700"
            >
              <div className="w-20 shrink-0 border-r border-slate-200 py-2 pl-2 pr-2 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                {formatTime(h)}
              </div>
              <div className="min-h-[48px] flex-1 py-1 pr-2">
                {list.map((item) => (
                  <div
                    key={item._id}
                    className="mb-1 flex items-center justify-between rounded-lg bg-primary-50 px-3 py-2 dark:bg-primary-900/30"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {item.title}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3 w-3" />
                        {item.startTime} - {item.endTime}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDelete?.(item)}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:text-red-400"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
