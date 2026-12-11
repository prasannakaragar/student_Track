import React, { useState, useMemo } from 'react';
import { Search, Filter, Users } from 'lucide-react';
import { useStudents } from '../hooks/useStudents.js';
import {
  calculateOverallPercentage,
  calculatePerformanceStatus,
} from '../utils/calculations.js';
import StudentTable from '../components/StudentTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

const FILTER_OPTIONS = [
  'All Students',
  'Excellent',
  'Very Good',
  'Good',
  'Average',
  'Needs Improvement',
  'Incomplete',
];

export default function Students() {
  const { students, openAddModal, openEditModal, deleteStudent } = useStudents();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Students');
  const [studentToDelete, setStudentToDelete] = useState(null);

  const filteredStudents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return students.filter((student) => {
      const pct = calculateOverallPercentage(student);
      const status = calculatePerformanceStatus(pct);

      if (statusFilter !== 'All Students' && status !== statusFilter) {
        return false;
      }

      if (!query) return true;

      const nameMatch = student.name.toLowerCase().includes(query);
      const idMatch = student.studentId.toLowerCase().includes(query);
      const classMatch = `${student.className} ${student.section}`.toLowerCase().includes(query);

      return nameMatch || idMatch || classMatch;
    });
  }, [students, searchQuery, statusFilter]);

  const handleConfirmDelete = () => {
    if (studentToDelete) {
      deleteStudent(studentToDelete.id);
      setStudentToDelete(null);
    }
  };

  if (students.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No students added yet"
        description="Start by adding a student record. You can enter marks for all six subjects or save an incomplete profile and update marks later."
        actionLabel="Add Student"
        onAction={openAddModal}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar: Count, Search, and Filters */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">Student Directory</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
              {filteredStudents.length} of {students.length}
            </span>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, ID, or class..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
            />
          </div>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 shrink-0 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Filter:
          </span>
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setStatusFilter(option)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table or Filtered Empty State */}
      {filteredStudents.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching students found"
          description="Try adjusting your search query or clearing the selected performance filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearchQuery('');
            setStatusFilter('All Students');
          }}
        />
      ) : (
        <StudentTable
          students={filteredStudents}
          onEdit={openEditModal}
          onDelete={(student) => setStudentToDelete(student)}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete Student Record"
        message={
          studentToDelete
            ? `Are you sure you want to delete ${studentToDelete.name} (${studentToDelete.studentId})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Student"
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </div>
  );
}
