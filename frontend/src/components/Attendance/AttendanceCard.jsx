import { TrendingUp, TrendingDown } from 'lucide-react';

export default function AttendanceCard({ courseName, attendance }) {
  const total = attendance?.classesHeld ?? 0;
  const attended = attendance?.classesAttended ?? 0;
  const pct = total > 0 ? Math.round((attended / total) * 100) : 0;
  const status = pct >= 75 ? 'good' : pct >= 50 ? 'warning' : 'low';

  const statusConfig = {
    good: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-300', icon: TrendingUp },
    warning: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300', icon: TrendingUp },
    low: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-300', icon: TrendingDown },
  };
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
      <h4 className="mb-3 font-semibold text-slate-900 dark:text-slate-100">{courseName}</h4>
      <div className="flex items-end justify-between">
        <div>
          <p className={`text-2xl font-bold ${config.text}`}>{pct}%</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {attended} / {total} classes
          </p>
        </div>
        <div className={`rounded-full p-2 ${config.bg}`}>
          <Icon className={`h-6 w-6 ${config.text}`} />
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={`h-full rounded-full transition-all ${
            status === 'good' ? 'bg-green-500' : status === 'warning' ? 'bg-amber-500' : 'bg-red-500'
          }`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}
