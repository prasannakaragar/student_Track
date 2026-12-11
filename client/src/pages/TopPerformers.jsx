import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Medal, Info, Eye } from 'lucide-react';
import { useStudents } from '../hooks/useStudents.js';
import { calculateStudentRankings } from '../utils/calculations.js';
import EmptyState from '../components/EmptyState.jsx';
import { GradeBadge } from '../components/StatusBadge.jsx';

const PODIUM_STYLES = {
  1: {
    ring: 'border-amber-200 bg-amber-50/40',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    iconColor: 'text-amber-500',
    order: 'order-1 sm:order-2 sm:-mt-3',
  },
  2: {
    ring: 'border-slate-200 bg-slate-50/60',
    badge: 'bg-slate-200 text-slate-700 border-slate-300',
    iconColor: 'text-slate-500',
    order: 'order-2 sm:order-1',
  },
  3: {
    ring: 'border-orange-200 bg-orange-50/40',
    badge: 'bg-orange-100 text-orange-800 border-orange-200',
    iconColor: 'text-orange-500',
    order: 'order-3 sm:order-3',
  },
};

export default function TopPerformers() {
  const { students, openAddModal } = useStudents();

  const { rankings, incompleteCount } = useMemo(() => {
    const ranked = calculateStudentRankings(students);
    return {
      rankings: ranked,
      incompleteCount: students.length - ranked.length,
    };
  }, [students]);

  if (students.length === 0) {
    return (
      <EmptyState
        icon={Trophy}
        title="No leaderboard entries yet"
        description="Add students and enter marks for all six subjects to see official class rankings and top performers."
        actionLabel="Add Student"
        onAction={openAddModal}
      />
    );
  }

  if (rankings.length === 0) {
    return (
      <EmptyState
        icon={Trophy}
        title="No official toppers yet"
        description={`All ${students.length} student ${
          students.length === 1 ? 'profile is' : 'profiles are'
        } currently incomplete. Complete all six subject marks to generate official rankings.`}
        actionLabel="Add Student"
        onAction={openAddModal}
      />
    );
  }

  const podiumTopThree = rankings.slice(0, 3);

  return (
    <div className="space-y-6">
      {incompleteCount > 0 && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-600">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>
            {incompleteCount} {incompleteCount === 1 ? 'student with incomplete marks is' : 'students with incomplete marks are'} excluded from official rankings until all six subjects are graded.
          </span>
        </div>
      )}

      {/* Subtle Podium Presentation for First Three Positions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        {podiumTopThree.map((student, index) => {
          const slot = index + 1;
          const style = PODIUM_STYLES[slot] || PODIUM_STYLES[3];
          const classLabel = [student.className, student.section].filter(Boolean).join(' - ') || '—';

          return (
            <div
              key={student.id}
              className={`bg-white rounded-xl border p-5 shadow-sm transition-shadow hover:shadow ${style.ring} ${style.order}`}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${style.badge}`}
                >
                  <Medal className={`w-3.5 h-3.5 ${style.iconColor}`} />
                  Rank #{student.rank}
                </span>
                <GradeBadge grade={student.grade} />
              </div>

              <Link
                to={`/students/${student.id}`}
                className="text-base font-semibold text-slate-900 hover:text-indigo-600 transition-colors block truncate"
              >
                {student.name}
              </Link>
              <p className="text-xs text-slate-500 mt-0.5">
                <span className="font-mono">{student.studentId}</span>
                {classLabel !== '—' ? ` · Class ${classLabel}` : ''}
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums">
                    {student.overallPercentage}%
                  </span>
                  <span className="text-xs text-slate-500 ml-1.5 tabular-nums">
                    ({student.totalObtained}/{student.totalMax})
                  </span>
                </div>
                <Link
                  to={`/students/${student.id}`}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Profile →
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Complete Leaderboard Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Complete Leaderboard</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Equal percentages share the same official rank
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {rankings.length} ranked {rankings.length === 1 ? 'student' : 'students'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Rank</th>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">Student ID</th>
                <th className="py-3.5 px-4">Class</th>
                <th className="py-3.5 px-4">Percentage</th>
                <th className="py-3.5 px-4">Grade</th>
                <th className="py-3.5 px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rankings.map((student) => {
                const classLabel =
                  [student.className, student.section].filter(Boolean).join(' - ') || '—';
                return (
                  <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full text-xs font-semibold ${
                          student.rank === 1
                            ? 'bg-amber-100 text-amber-800'
                            : student.rank === 2
                            ? 'bg-slate-200 text-slate-700'
                            : student.rank === 3
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        #{student.rank}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                      <Link
                        to={`/students/${student.id}`}
                        className="hover:text-indigo-600 transition-colors"
                      >
                        {student.name}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {student.studentId}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{classLabel}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {student.overallPercentage}%
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <GradeBadge grade={student.grade} />
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-right">
                      <Link
                        to={`/students/${student.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
