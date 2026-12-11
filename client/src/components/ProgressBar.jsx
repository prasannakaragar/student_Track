import React from 'react';

export default function ProgressBar({ value, height = 'h-2', showLabel = false }) {
  const hasValue = value !== null && value !== undefined && Number.isFinite(value);
  const clamped = hasValue ? Math.max(0, Math.min(100, value)) : 0;

  let barColor = 'bg-slate-300';
  if (hasValue) {
    if (clamped >= 90) barColor = 'bg-emerald-500';
    else if (clamped >= 75) barColor = 'bg-indigo-600';
    else if (clamped >= 60) barColor = 'bg-blue-500';
    else if (clamped >= 40) barColor = 'bg-amber-500';
    else barColor = 'bg-rose-500';
  }

  return (
    <div className="flex items-center gap-3 w-full">
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${height}`}>
        <div
          className={`${barColor} ${height} rounded-full transition-all duration-300`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-600 w-12 text-right tabular-nums">
          {hasValue ? `${clamped}%` : '—'}
        </span>
      )}
    </div>
  );
}
