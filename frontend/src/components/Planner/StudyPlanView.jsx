import { Copy, Sparkles } from 'lucide-react';

export default function StudyPlanView({ plan, loading, onCopy }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 py-12 dark:border-slate-700 dark:bg-slate-800">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-200 border-t-primary-600" />
        <span className="text-sm text-slate-500">Generating study plan...</span>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500 dark:border-slate-600 dark:text-slate-400">
        Set a deadline and generate a study plan to see it here.
      </div>
    );
  }

  const content = typeof plan === 'string' ? plan : plan.plan ?? plan.summary ?? JSON.stringify(plan);

  return (
    <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
        <span className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
          <Sparkles className="h-5 w-5 text-primary-500" />
          Your Study Plan
        </span>
        {onCopy && (
          <button
            type="button"
            onClick={() => onCopy(content)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-900/30"
          >
            <Copy className="h-4 w-4" />
            Copy
          </button>
        )}
      </div>
      <div className="max-h-[300px] overflow-y-auto p-4">
        <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-sans">
          {content}
        </pre>
      </div>
    </div>
  );
}
