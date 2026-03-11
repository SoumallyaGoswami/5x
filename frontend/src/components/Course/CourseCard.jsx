import { Link } from 'react-router-dom';
import { Calendar, BookOpen, Trash2, Pencil } from 'lucide-react';

export default function CourseCard({ course, progress, onEdit, onDelete }) {
  const pct = progress ?? 0;
  const deadline = course.deadline
    ? new Date(course.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {course.name}
          </h3>
          {course.description && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
              {course.description}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onEdit?.(course)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-300"
            aria-label="Edit course"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(course)}
            className="rounded-lg p-2 text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400"
            aria-label="Delete course"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-3">
        <div className="mb-1 flex justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">Progress</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">{Math.round(pct)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div
            className="h-full rounded-full bg-primary-500 transition-all"
            style={{ width: `${Math.min(100, pct)}%` }}
          />
        </div>
      </div>

      {deadline && (
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Calendar className="h-4 w-4" />
          <span>Deadline: {deadline}</span>
        </div>
      )}

      <Link
        to={`/courses/${course._id}`}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-primary-500 bg-primary-50 py-2 text-sm font-medium text-primary-700 transition-colors hover:bg-primary-100 dark:border-primary-600 dark:bg-primary-900/30 dark:text-primary-400 dark:hover:bg-primary-900/50"
      >
        <BookOpen className="h-4 w-4" />
        View Syllabus
      </Link>
    </div>
  );
}
