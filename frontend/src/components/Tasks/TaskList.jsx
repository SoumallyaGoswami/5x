import { Check, Trash2, Calendar } from 'lucide-react';

export default function TaskList({ tasks = [], onToggle, onDelete, filter = 'all' }) {
  const filtered =
    filter === 'completed'
      ? tasks.filter((t) => t.completed)
      : filter === 'pending'
      ? tasks.filter((t) => !t.completed)
      : tasks;

  return (
    <ul className="space-y-2">
      {filtered.length === 0 ? (
        <li className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-600 dark:text-slate-400">
          No tasks to show.
        </li>
      ) : (
        filtered.map((task) => {
          const due = task.dueDate
            ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            : null;
          return (
            <li
              key={task._id}
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800"
            >
              <button
                type="button"
                onClick={() => onToggle?.(task)}
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border ${
                  task.completed ? 'border-primary-500 bg-primary-500 text-white' : 'border-slate-300 dark:border-slate-600'
                }`}
                aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
              >
                {task.completed && <Check className="h-3.5 w-3.5" />}
              </button>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm ${
                    task.completed ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {task.title}
                </p>
                {due && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {due}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDelete?.(task)}
                className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-slate-700 dark:hover:text-red-400"
                aria-label="Delete task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          );
        })
      )}
    </ul>
  );
}
