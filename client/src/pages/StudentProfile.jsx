import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  User,
  Award,
  CheckCircle2,
  AlertTriangle,
  Info,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import { useStudents } from '../hooks/useStudents.js';
import {
  FIXED_SUBJECTS,
  hasValidMark,
  calculateSubjectPercentage,
  calculateTotalObtainedMarks,
  calculateTotalMaximumMarks,
  calculateOverallPercentage,
  calculateGrade,
  calculatePerformanceStatus,
  getStudentRank,
  getStudentInsights,
  isStudentComplete,
} from '../utils/calculations.js';
import { GradeBadge, StatusBadge } from '../components/StatusBadge.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { students, openEditModal, deleteStudent } = useStudents();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const student = useMemo(() => students.find((s) => s.id === id), [students, id]);

  const profileData = useMemo(() => {
    if (!student) return null;
    const complete = isStudentComplete(student);
    const totalObtained = calculateTotalObtainedMarks(student);
    const totalMax = calculateTotalMaximumMarks(student);
    const overallPercentage = calculateOverallPercentage(student);
    const grade = calculateGrade(overallPercentage);
    const status = calculatePerformanceStatus(overallPercentage);
    const rank = getStudentRank(students, student.id);
    const insights = getStudentInsights(student);

    const subjectRows = FIXED_SUBJECTS.map((subject) => {
      const entry = student.marks?.[subject];
      const valid = hasValidMark(entry);
      const percentage = valid ? calculateSubjectPercentage(entry.obtained, entry.max) : null;
      return {
        subject,
        shortName: subject === 'Social Studies' ? 'Social' : subject === 'Mathematics' ? 'Maths' : subject,
        obtained: valid ? entry.obtained : null,
        max: entry?.max ?? 100,
        percentage,
        radarScore: percentage ?? 0,
      };
    });

    return {
      complete,
      totalObtained,
      totalMax,
      overallPercentage,
      grade,
      status,
      rank,
      insights,
      subjectRows,
    };
  }, [student, students]);

  if (!student || !profileData) {
    return (
      <EmptyState
        icon={User}
        title="Student profile not found"
        description="The requested student record does not exist or may have been deleted."
        actionLabel="Back to Students"
        onAction={() => navigate('/students')}
      />
    );
  }

  const handleConfirmDelete = () => {
    deleteStudent(student.id);
    setConfirmDeleteOpen(false);
    navigate('/students');
  };

  const insightIcon = (type) => {
    if (type === 'positive') return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
    if (type === 'warning') return <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />;
    if (type === 'neutral') return <TrendingUp className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />;
    return <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />;
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Students
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => openEditModal(student)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Pencil className="w-4 h-4 text-blue-600" />
            Edit Student
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete Student
          </button>
        </div>
      </div>

      {/* Student Information + Academic Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Information */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm lg:col-span-1">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-semibold text-base shrink-0">
                {student.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">{student.name}</h2>
                <p className="text-xs font-mono text-slate-500">{student.studentId}</p>
              </div>
            </div>
            <StatusBadge status={profileData.status} />
          </div>

          <dl className="space-y-3 text-sm border-t border-slate-100 pt-4">
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Class</dt>
              <dd className="font-medium text-slate-900">{student.className || '—'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Section</dt>
              <dd className="font-medium text-slate-900">{student.section || '—'}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500">Academic Year</dt>
              <dd className="font-medium text-slate-900">{student.academicYear || '—'}</dd>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <dt className="text-slate-500 text-xs uppercase tracking-wider font-medium mb-1">
                Remarks
              </dt>
              <dd className="text-slate-700 text-sm leading-relaxed">
                {student.remarks || 'No remarks recorded.'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Academic Summary */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Academic Summary</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {profileData.complete
                    ? 'Official metrics calculated across all six subjects'
                    : 'Incomplete profile — official percentage and rank require all six subjects'}
                </p>
              </div>
              <Award className="w-5 h-5 text-indigo-600" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-xs text-slate-500">Total Obtained</p>
                <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
                  {profileData.totalMax > 0 ? profileData.totalObtained : '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-xs text-slate-500">Total Maximum</p>
                <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
                  {profileData.totalMax > 0 ? profileData.totalMax : '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-xs text-slate-500">Overall Percentage</p>
                <p className="mt-1 text-xl font-semibold text-indigo-600 tabular-nums">
                  {profileData.overallPercentage !== null
                    ? `${profileData.overallPercentage}%`
                    : 'Incomplete'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-xs text-slate-500">Grade</p>
                <div className="mt-1.5">
                  <GradeBadge grade={profileData.grade} />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-xs text-slate-500">Class Rank</p>
                <p className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
                  {profileData.rank !== null ? `#${profileData.rank}` : 'Unranked'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p className="text-xs text-slate-500">Performance Status</p>
                <div className="mt-1.5">
                  <StatusBadge status={profileData.status} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subject-wise Marks + Radar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject-wise Marks */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm lg:col-span-7">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Subject-wise Marks</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Detailed breakdown across all six subjects
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {profileData.subjectRows.map((row) => (
              <div
                key={row.subject}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/40 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900">{row.subject}</span>
                  <span className="text-xs font-semibold text-slate-700 tabular-nums">
                    {row.obtained !== null ? `${row.obtained} / ${row.max}` : 'Not entered'}
                  </span>
                </div>
                <ProgressBar value={row.percentage} showLabel />
              </div>
            ))}
          </div>
        </div>

        {/* Radar Chart */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm lg:col-span-5">
          <div className="mb-2">
            <h2 className="text-sm font-semibold text-slate-900">Subject Performance Chart</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Percentage comparison across six subjects
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={profileData.subjectRows}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="shortName"
                  tick={{ fontSize: 11, fill: '#475569' }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.75rem',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                  formatter={(_val, _name, props) => [
                    props.payload.percentage !== null
                      ? `${props.payload.percentage}% (${props.payload.obtained}/${props.payload.max})`
                      : 'Not entered',
                    props.payload.subject,
                  ]}
                />
                <Radar
                  name={student.name}
                  dataKey="radarScore"
                  stroke="#4f46e5"
                  fill="#4f46e5"
                  fillOpacity={0.22}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-900">Performance Insights</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Automatically generated from actual entered marks
          </p>
        </div>
        <ul className="space-y-2.5">
          {profileData.insights.map((insight, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200/60 text-sm text-slate-700"
            >
              {insightIcon(insight.type)}
              <span>{insight.text}</span>
            </li>
          ))}
        </ul>
      </div>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Delete Student Record"
        message={`Are you sure you want to delete ${student.name} (${student.studentId})? This action cannot be undone.`}
        confirmLabel="Delete Student"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
