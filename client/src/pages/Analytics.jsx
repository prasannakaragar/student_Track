import React, { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useStudents } from '../hooks/useStudents.js';
import {
  calculateClassAverage,
  calculateSubjectAverages,
  calculateStudentRankings,
  calculateGradeDistribution,
  calculatePerformanceDistribution,
} from '../utils/calculations.js';
import EmptyState from '../components/EmptyState.jsx';

const GRADE_COLORS = {
  'A+': '#10b981',
  A: '#4f46e5',
  'B+': '#3b82f6',
  B: '#0ea5e9',
  C: '#f59e0b',
  D: '#f97316',
  F: '#ef4444',
};

export default function Analytics() {
  const { students, openAddModal } = useStudents();

  const analytics = useMemo(() => {
    const classAverage = calculateClassAverage(students);
    const rankings = calculateStudentRankings(students);
    const subjectAverages = calculateSubjectAverages(students);
    const gradeDistribution = calculateGradeDistribution(students);
    const nonZeroGrades = gradeDistribution.filter((g) => g.count > 0);
    const performanceDistribution = calculatePerformanceDistribution(students);

    const highestPercentage = rankings.length > 0 ? rankings[0].overallPercentage : null;
    const lowestPercentage =
      rankings.length > 0 ? rankings[rankings.length - 1].overallPercentage : null;
    const above75Count = rankings.filter((s) => s.overallPercentage > 75).length;
    const below40Count = rankings.filter((s) => s.overallPercentage < 40).length;

    return {
      totalStudents: students.length,
      completeCount: rankings.length,
      classAverage,
      highestPercentage,
      lowestPercentage,
      above75Count,
      below40Count,
      subjectAverages,
      gradeDistribution,
      nonZeroGrades,
      performanceDistribution,
    };
  }, [students]);

  if (students.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No analytics data available"
        description="Add students and enter subject marks to view subject averages, grade distribution, and class performance trends."
        actionLabel="Add Student"
        onAction={openAddModal}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* E. Class Performance Summary */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-900">Class Performance Summary</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Aggregate academic metrics across {analytics.completeCount} complete{' '}
            {analytics.completeCount === 1 ? 'profile' : 'profiles'} ({analytics.totalStudents} total)
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <p className="text-xs text-slate-500">Overall Class Avg</p>
            <p className="mt-1 text-xl font-semibold text-indigo-600 tabular-nums">
              {analytics.classAverage !== null ? `${analytics.classAverage}%` : '—'}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <p className="text-xs text-slate-500">Highest %</p>
            <p className="mt-1 text-xl font-semibold text-emerald-600 tabular-nums">
              {analytics.highestPercentage !== null ? `${analytics.highestPercentage}%` : '—'}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <p className="text-xs text-slate-500">Lowest %</p>
            <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
              {analytics.lowestPercentage !== null ? `${analytics.lowestPercentage}%` : '—'}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <p className="text-xs text-slate-500">Total Students</p>
            <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
              {analytics.totalStudents}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <p className="text-xs text-slate-500">Above 75%</p>
            <p className="mt-1 text-xl font-semibold text-blue-600 tabular-nums">
              {analytics.above75Count}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
            <p className="text-xs text-slate-500">Below 40%</p>
            <p className="mt-1 text-xl font-semibold text-rose-600 tabular-nums">
              {analytics.below40Count}
            </p>
          </div>
        </div>
      </div>

      {/* Row 1: Subject-wise Average Marks & Grade Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* A. Subject-wise Average Marks */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Subject-wise Average Marks</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mean obtained marks across all six subjects
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.subjectAverages}
                margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.75rem',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                  formatter={(value, _name, props) => [
                    `${value} marks (${props.payload.averagePercentage}%)`,
                    'Class Average',
                  ]}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.subject || label}
                />
                <Bar dataKey="averageMarks" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* B. Grade Distribution */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Grade Distribution</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown of students across letter grades (complete profiles)
            </p>
          </div>
          {analytics.nonZeroGrades.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">
              Complete all six subject marks for at least one student to view grade distribution.
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.nonZeroGrades}
                    dataKey="count"
                    nameKey="grade"
                    cx="50%"
                    cy="48%"
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={3}
                  >
                    {analytics.nonZeroGrades.map((entry) => (
                      <Cell
                        key={entry.grade}
                        fill={GRADE_COLORS[entry.grade] || '#64748b'}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '0.75rem',
                      borderColor: '#e2e8f0',
                      fontSize: '12px',
                    }}
                    formatter={(value, name, props) => [
                      `${value} ${value === 1 ? 'student' : 'students'} (${props.payload.percentage}%)`,
                      `Grade ${name}`,
                    ]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={32}
                    formatter={(value) => `Grade ${value}`}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Student Performance Distribution & Subject Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* C. Student Performance Distribution */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Student Performance Distribution
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Number of students within each percentage bracket
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.performanceDistribution}
                margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="bracket"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.75rem',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [
                    `${value} ${value === 1 ? 'student' : 'students'}`,
                    'Count',
                  ]}
                />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* D. Subject Comparison (Highest vs Average vs Lowest %) */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Subject Comparison</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Highest, average, and lowest percentage across all six subjects
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.subjectAverages}
                margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.75rem',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [`${value}%`, name]}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.subject || label}
                />
                <Legend verticalAlign="top" height={30} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  name="Highest %"
                  dataKey="highestPercentage"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={20}
                />
                <Bar
                  name="Average %"
                  dataKey="averagePercentage"
                  fill="#4f46e5"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={20}
                />
                <Bar
                  name="Lowest %"
                  dataKey="lowestPercentage"
                  fill="#f59e0b"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
