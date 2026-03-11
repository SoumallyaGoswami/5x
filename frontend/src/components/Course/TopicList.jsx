import { Check, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

export default function TopicList({ topics = [], onToggle, onDelete }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between px-4 py-3 text-left font-medium text-slate-900 dark:text-slate-100"
      >
        <span className="flex items-center gap-2">
          {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          Topics ({topics.filter((t) => t.completed).length}/{topics.length})
        </span>
      </button>
      {expanded && (
        <ul className="divide-y divide-slate-200 dark:divide-slate-700">
          {topics.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No topics yet. Add one to get started.
            </li>
          ) : (
            topics.map((topic) => (
              <li
                key={topic._id}
                className="flex items-center justify-between gap-2 px-4 py-2.5"
              >
                <button
                  type="button"
                  onClick={() => onToggle?.(topic)}
                  className={`flex flex-1 items-center gap-2 text-left ${
                    topic.completed ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                      topic.completed
                        ? 'border-primary-500 bg-primary-500 text-white'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {topic.completed && <Check className="h-3 w-3" />}
                  </span>
                  {topic.name}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete?.(topic)}
                  className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-slate-700 dark:hover:text-red-400"
                  aria-label="Delete topic"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
