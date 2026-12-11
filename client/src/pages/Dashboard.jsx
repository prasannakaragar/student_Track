import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  TrendingUp,
  Award,
  AlertTriangle,
  ArrowRight,
  Database,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useStudents } from '../hooks/useStudents.js';
import {
  calculateClassAverage,
  calculateSubjectAverages,
  calculateStudentRankings,
  calculateOverallPercentage,
  calculateGrade,
  isStudentComplete,
} from '../utils/calculations.js';
import StatCard from '../components/StatCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { GradeBadge } from '../components/StatusBadge.jsx';

export default function Dashboard() {
  const { students, openAddModal, loadDemoData } = useStudents();

  const stats = useMemo(() => {
    const completeCount = students.filter(isStudentComplete).length;
    const classAverage = calculateClassAverage(students);
    const rankings = calculateStudentRankings(students);
    const highestScorer = rankings[0] || null;
    const needsImprovementCount = rankings.filter((s) => s.overallPercentage < 40).length;
    const subjectAverages = calculateSubjectAverages(students);

    const recentStudents = [...students]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);

    const topFive = rankings.slice(0, 5);

    return {
      totalStudents: students.length,
      completeCount,
      classAverage,
      highestScorer,
      needsImprovementCount,
      subjectAverages,
      recentStudents,
      topFive,
    };
  }, [students]);

  if (students.length === 0) {
    return (
      <div className="space-y-6">
        <EmptyState
          title="Welcome to Student Track"
          description="No student records have been added yet. Add your first student with marks across the six subjects, or load sample demo data to explore the analytics."
          actionLabel="Add First Student"
          onAction={openAddModal}
          secondaryActionLabel="Load Sample Demo Data"
          onSecondaryAction={loadDemoData}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          subtitle={`${stats.completeCount} complete · ${
            stats.totalStudents - stats.completeCount
          } incomplete`}
          icon={Users}
          tone="indigo"
        />
        <StatCard
          title="Class Average"
          value={stats.classAverage !== null ? `${stats.classAverage}%` : '—'}
          subtitle={
            stats.completeCount > 0
              ? `Across ${stats.completeCount} complete ${
                  stats.completeCount === 1 ? 'profile' : 'profiles'
                }`
              : 'Requires at least 1 complete profile'
          }
          icon={TrendingUp}
          tone="blue"
        />
        <StatCard
          title="Highest Scorer"
          value={stats.highestScorer ? stats.highestScorer.name : '—'}
          subtitle={
            stats.highestScorer
              ? `${stats.highestScorer.overallPercentage}% overall (${stats.highestScorer.grade})`
              : 'No ranked students yet'
          }
          icon={Award}
          tone="emerald"
        />
        <StatCard
          title="Needs Improvement"
          value={stats.needsImprovementCount}
          subtitle="Students scoring below 40%"
          icon={AlertTriangle}
          tone="rose"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* A. Class Performance Overview */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Class Performance Overview</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Average marks trend across the six fixed subjects
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={stats.subjectAverages}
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
                <Line
                  type="monotone"
                  dataKey="averageMarks"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* B. Subject-wise Performance */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Subject-wise Performance</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Average marks comparison per subject
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.subjectAverages}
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
                    'Average Marks',
                  ]}
                  labelFormatter={(label, payload) => payload?.[0]?.payload?.subject || label}
                />
                <Bar dataKey="averageMarks" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Tables: Recently Added & Top 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* C. Recently Added Students */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recently Added Students</h2>
              <p className="text-xs text-slate-500 mt-0.5">Latest 5 student profiles</p>
            </div>
            <Link
              to="/students"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {stats.recentStudents.map((student) => {
              const pct = calculateOverallPercentage(student);
              const grade = calculateGrade(pct);
              return (
                <div
                  key={student.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{student.name}</p>
                    <p className="text-xs text-slate-500 font-mono">{student.studentId}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-800 tabular-nums">
                        {pct !== null ? `${pct}%` : 'Incomplete'}
                      </p>
                    </div>
                    <GradeBadge grade={grade} />
                    <Link
                      to={`/students/${student.id}`}
                      className="px-2.5 py-1 rounded-md text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                    >
                      View
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* D. Top 5 Students */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Top 5 Students</h2>
              <p className="text-xs text-slate-500 mt-0.5">Ranked by overall percentage</p>
            </div>
            <Link
              to="/top-performers"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Leaderboard <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {stats.topFive.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <Database className="w-6 h-6 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">
                Complete marks for all six subjects to rank top performers.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.topFive.map((student) => (
                <div
                  key={student.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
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
                    <div className="min-w-0">
                      <Link
                        to={`/students/${student.id}`}
                        className="text-sm font-medium text-slate-900 hover:text-indigo-600 truncate block"
                      >
                        {student.name}
                      </Link>
                      <p className="text-xs text-slate-500 font-mono">{student.studentId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-slate-800 tabular-nums">
                      {student.overallPercentage}%
                    </span>
                    <GradeBadge grade={student.grade} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
