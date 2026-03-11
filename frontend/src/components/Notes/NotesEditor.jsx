import { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

export default function NotesEditor({ note, onSave, onSummarize, summarization }) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(note?.title ?? '');
    setContent(note?.content ?? '');
  }, [note?._id, note?.title, note?.content]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave?.({ title, content });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 p-3 dark:border-slate-700">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
          className="flex-1 rounded border-0 bg-transparent text-lg font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        <div className="flex gap-2">
          {onSummarize && (
            <button
              type="button"
              onClick={() => onSummarize(content)}
              disabled={!content.trim() || summarization?.loading}
              className="flex items-center gap-1.5 rounded-lg bg-primary-100 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-200 disabled:opacity-50 dark:bg-primary-900/50 dark:text-primary-300 dark:hover:bg-primary-900/70"
            >
              <Sparkles className="h-4 w-4" />
              Summarize
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-primary-500 px-4 py-1.5 text-sm font-medium text-white hover:bg-primary-600 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Write your notes here..."
        className="min-h-[200px] flex-1 resize-none rounded-b-lg border-0 bg-transparent p-4 text-slate-700 outline-none placeholder:text-slate-400 focus:ring-0 dark:text-slate-300 dark:placeholder:text-slate-500"
        rows={10}
      />
      {summarization?.summary && (
        <div className="border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
          <h4 className="mb-2 font-medium text-slate-900 dark:text-slate-100">Summary</h4>
          <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-400">
            {summarization.summary}
          </p>
          {summarization.onCopy && (
            <button
              type="button"
              onClick={() => summarization.onCopy(summarization.summary)}
              className="mt-2 text-sm text-primary-600 hover:underline dark:text-primary-400"
            >
              Copy summary
            </button>
          )}
        </div>
      )}
    </div>
  );
}
