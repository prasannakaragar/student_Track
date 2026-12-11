import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useStudents } from '../hooks/useStudents.js';

const TOAST_STYLES = {
  success: {
    container: 'bg-white border-emerald-200 text-slate-800',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
  },
  error: {
    container: 'bg-white border-rose-200 text-slate-800',
    icon: <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />,
  },
  info: {
    container: 'bg-white border-indigo-200 text-slate-800',
    icon: <Info className="w-4 h-4 text-indigo-600 shrink-0" />,
  },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useStudents();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm ${style.container}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {style.icon}
              <span className="font-medium truncate">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
