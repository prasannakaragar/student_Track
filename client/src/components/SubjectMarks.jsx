import React from 'react';
import { FIXED_SUBJECTS, calculateSubjectPercentage } from '../utils/calculations.js';

export default function SubjectMarks({ marks, subjectErrors = {}, onChange }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Subject Marks</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Leave obtained marks blank if not yet graded. Blank marks are not treated as zero.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {FIXED_SUBJECTS.map((subject) => {
          const entry = marks[subject] || { obtained: '', max: 100 };
          const error = subjectErrors[subject];
          const pct =
            !error && entry.obtained !== '' && entry.obtained !== null
              ? calculateSubjectPercentage(entry.obtained, entry.max)
              : null;

          return (
            <div
              key={subject}
              className={`rounded-xl border p-3.5 transition-colors ${
                error ? 'border-rose-300 bg-rose-50/40' : 'border-slate-200 bg-slate-50/50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor={`subject-obtained-${subject}`}
                  className="text-sm font-medium text-slate-800"
                >
                  {subject}
                </label>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {pct !== null ? `${pct}%` : 'Not entered'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block text-[11px] text-slate-500 mb-1">Obtained</label>
                  <input
                    id={`subject-obtained-${subject}`}
                    type="number"
                    step="any"
                    placeholder="—"
                    value={entry.obtained}
                    onChange={(e) => onChange(subject, 'obtained', e.target.value)}
                    className={`w-full px-3 py-1.5 text-sm bg-white border rounded-lg focus:outline-none focus:ring-2 transition-shadow tabular-nums ${
                      error
                        ? 'border-rose-300 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                    }`}
                  />
                </div>
                <span className="text-slate-400 pt-4 font-medium">/</span>
                <div className="w-24">
                  <label
                    htmlFor={`subject-max-${subject}`}
                    className="block text-[11px] text-slate-500 mb-1"
                  >
                    Max Marks
                  </label>
                  <input
                    id={`subject-max-${subject}`}
                    type="number"
                    step="any"
                    min="1"
                    value={entry.max}
                    onChange={(e) => onChange(subject, 'max', e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 tabular-nums"
                  />
                </div>
              </div>

              {error && <p className="mt-1.5 text-xs text-rose-600 font-medium">{error}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
