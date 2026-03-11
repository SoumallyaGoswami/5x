import { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

const types = {
  success: { icon: CheckCircle, bg: 'bg-green-50 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-200', iconCls: 'text-green-500' },
  error: { icon: XCircle, bg: 'bg-red-50 dark:bg-red-900/30', text: 'text-red-800 dark:text-red-200', iconCls: 'text-red-500' },
  info: { icon: CheckCircle, bg: 'bg-blue-50 dark:bg-blue-900/30', text: 'text-blue-800 dark:text-blue-200', iconCls: 'text-blue-500' },
};

export default function Toast({ message, type = 'info', onClose, duration = 4000 }) {
  const config = types[type] ?? types.info;
  const Icon = config.icon;

  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  return (
    <div
      role="alert"
      className={`flex items-center gap-3 rounded-lg border px-4 py-3 shadow-lg ${config.bg} ${config.text} border-slate-200 dark:border-slate-600`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${config.iconCls}`} />
      <p className="flex-1 text-sm font-medium">{message}</p>
      <button
        type="button"
        onClick={onClose}
        className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
        aria-label="Close"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
