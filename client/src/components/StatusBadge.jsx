import React from 'react';

const STATUS_STYLES = {
  Excellent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Very Good': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Good: 'bg-blue-50 text-blue-700 border-blue-200',
  Average: 'bg-amber-50 text-amber-700 border-amber-200',
  'Needs Improvement': 'bg-rose-50 text-rose-700 border-rose-200',
  Incomplete: 'bg-slate-100 text-slate-600 border-slate-200',
};

const GRADE_STYLES = {
  'A+': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  A: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'B+': 'bg-blue-50 text-blue-700 border-blue-200',
  B: 'bg-sky-50 text-sky-700 border-sky-200',
  C: 'bg-amber-50 text-amber-700 border-amber-200',
  D: 'bg-orange-50 text-orange-700 border-orange-200',
  F: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Incomplete;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style}`}
    >
      {status}
    </span>
  );
}

export function GradeBadge({ grade }) {
  if (!grade) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-500 border border-slate-200">
        —
      </span>
    );
  }
  const style = GRADE_STYLES[grade] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-md text-xs font-semibold border ${style}`}
    >
      {grade}
    </span>
  );
}
