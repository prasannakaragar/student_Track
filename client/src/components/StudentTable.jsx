import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import {
  calculateTotalObtainedMarks,
  calculateTotalMaximumMarks,
  calculateOverallPercentage,
  calculateGrade,
  calculatePerformanceStatus,
  isStudentComplete,
  countCompletedSubjects,
  FIXED_SUBJECTS,
} from '../utils/calculations.js';
import { GradeBadge, StatusBadge } from './StatusBadge.jsx';

export default function StudentTable({ students, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 px-4">Student ID</th>
              <th className="py-3.5 px-4">Student Name</th>
              <th className="py-3.5 px-4">Class / Section</th>
              <th className="py-3.5 px-4">Overall Marks</th>
              <th className="py-3.5 px-4">Percentage</th>
              <th className="py-3.5 px-4">Grade</th>
              <th className="py-3.5 px-4">Performance Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {students.map((student) => {
              const complete = isStudentComplete(student);
              const completedCount = countCompletedSubjects(student);
              const totalObt = calculateTotalObtainedMarks(student);
              const totalMax = calculateTotalMaximumMarks(student);
              const pct = calculateOverallPercentage(student);
              const grade = calculateGrade(pct);
              const status = calculatePerformanceStatus(pct);
              const classLabel = [student.className, student.section].filter(Boolean).join(' - ') || '—';

              return (
                <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {student.studentId}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/students/${student.id}`}
                        className="hover:text-indigo-600 transition-colors"
                      >
                        {student.name}
                      </Link>
                      {student.isDemo && (
                        <span className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-slate-100 text-slate-500 border border-slate-200">
                          Demo
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{classLabel}</td>
                  <td className="py-3.5 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                    {completedCount === 0 ? (
                      <span className="text-slate-400">No marks</span>
                    ) : complete ? (
                      `${totalObt} / ${totalMax}`
                    ) : (
                      <span className="text-slate-500">
                        {totalObt} / {totalMax}{' '}
                        <span className="text-xs text-slate-400">
                          ({completedCount}/{FIXED_SUBJECTS.length})
                        </span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800 tabular-nums whitespace-nowrap">
                    {pct !== null ? `${pct}%` : <span className="text-slate-400 font-normal">—</span>}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <GradeBadge grade={grade} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={status} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Link
                        to={`/students/${student.id}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="View Profile"
                        aria-label={`View ${student.name}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onEdit(student)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Edit Student"
                        aria-label={`Edit ${student.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(student)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Student"
                        aria-label={`Delete ${student.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
