import React from 'react';
import { UserPlus, GraduationCap } from 'lucide-react';

export default function EmptyState({
  icon: Icon = GraduationCap,
  title = 'No student records yet',
  description = 'Add your first student to start tracking subject marks, class averages, and performance insights.',
  actionLabel = 'Add Student',
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-14 text-center">
      <div className="mx-auto w-12 h-12 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {(onAction || onSecondaryAction) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              {actionLabel}
            </button>
          )}
          {onSecondaryAction && secondaryActionLabel && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-slate-700 border border-slate-200 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              {secondaryActionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
