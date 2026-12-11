import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Save } from 'lucide-react';
import { FIXED_SUBJECTS, DEFAULT_MAX_MARKS } from '../utils/calculations.js';
import { validateStudentForm } from '../utils/validation.js';
import { useStudents } from '../hooks/useStudents.js';
import SubjectMarks from './SubjectMarks.jsx';

function buildInitialMarks(student) {
  const marks = {};
  FIXED_SUBJECTS.forEach((subject) => {
    const entry = student?.marks?.[subject];
    marks[subject] = {
      obtained:
        entry && entry.obtained !== null && entry.obtained !== undefined
          ? String(entry.obtained)
          : '',
      max: entry && entry.max ? String(entry.max) : String(DEFAULT_MAX_MARKS),
    };
  });
  return marks;
}

export default function StudentForm() {
  const {
    students,
    isFormOpen,
    editingStudent,
    closeFormModal,
    addStudent,
    updateStudent,
  } = useStudents();

  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    className: '',
    section: '',
    academicYear: '2026-2027',
    remarks: '',
    marks: buildInitialMarks(null),
  });
  const [errors, setErrors] = useState({});
  const [subjectErrors, setSubjectErrors] = useState({});

  useEffect(() => {
    if (!isFormOpen) return;
    if (editingStudent) {
      setFormData({
        name: editingStudent.name || '',
        studentId: editingStudent.studentId || '',
        className: editingStudent.className || '',
        section: editingStudent.section || '',
        academicYear: editingStudent.academicYear || '',
        remarks: editingStudent.remarks || '',
        marks: buildInitialMarks(editingStudent),
      });
    } else {
      setFormData({
        name: '',
        studentId: '',
        className: '',
        section: '',
        academicYear: '2026-2027',
        remarks: '',
        marks: buildInitialMarks(null),
      });
    }
    setErrors({});
    setSubjectErrors({});
  }, [isFormOpen, editingStudent]);

  useEffect(() => {
    if (!isFormOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') closeFormModal();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFormOpen, closeFormModal]);

  if (!isFormOpen) return null;

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubjectChange = (subject, field, value) => {
    setFormData((prev) => ({
      ...prev,
      marks: {
        ...prev.marks,
        [subject]: {
          ...prev.marks[subject],
          [field]: value,
        },
      },
    }));
    if (subjectErrors[subject]) {
      setSubjectErrors((prev) => {
        const next = { ...prev };
        delete next[subject];
        return next;
      });
    }
  };

  const enteredCount = FIXED_SUBJECTS.filter((s) => {
    const val = formData.marks[s]?.obtained;
    return val !== '' && val !== null && val !== undefined;
  }).length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = validateStudentForm(formData, students, editingStudent?.id || null);

    if (!result.isValid) {
      setErrors(result.errors);
      setSubjectErrors(result.subjectErrors);
      return;
    }

    if (editingStudent) {
      updateStudent(editingStudent.id, result.sanitizedStudent);
    } else {
      addStudent(result.sanitizedStudent);
    }
    closeFormModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingStudent ? 'Edit Student Record' : 'Add New Student'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter student details and marks across all six subjects.
            </p>
          </div>
          <button
            type="button"
            onClick={closeFormModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="student-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Student Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="student-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                Student Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                placeholder="e.g., Ananya Rao"
                value={formData.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                className={`w-full px-3.5 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.name
                    ? 'border-rose-300 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="student-id" className="block text-xs font-medium text-slate-700 mb-1.5">
                Student ID <span className="text-rose-500">*</span>
              </label>
              <input
                id="student-id"
                type="text"
                placeholder="e.g., STU-101"
                value={formData.studentId}
                onChange={(e) => handleFieldChange('studentId', e.target.value)}
                className={`w-full px-3.5 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.studentId
                    ? 'border-rose-300 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
              {errors.studentId && <p className="mt-1 text-xs text-rose-600">{errors.studentId}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="student-class" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Class
                </label>
                <input
                  id="student-class"
                  type="text"
                  placeholder="e.g., 10"
                  value={formData.className}
                  onChange={(e) => handleFieldChange('className', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
              <div>
                <label htmlFor="student-section" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Section
                </label>
                <input
                  id="student-section"
                  type="text"
                  placeholder="e.g., A"
                  value={formData.section}
                  onChange={(e) => handleFieldChange('section', e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label htmlFor="academic-year" className="block text-xs font-medium text-slate-700 mb-1.5">
                Academic Year
              </label>
              <input
                id="academic-year"
                type="text"
                placeholder="e.g., 2026-2027"
                value={formData.academicYear}
                onChange={(e) => handleFieldChange('academicYear', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="student-remarks" className="block text-xs font-medium text-slate-700 mb-1.5">
                Remarks (Optional)
              </label>
              <input
                id="student-remarks"
                type="text"
                placeholder="Teacher notes or observations"
                value={formData.remarks}
                onChange={(e) => handleFieldChange('remarks', e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Six Fixed Subjects */}
          <SubjectMarks
            marks={formData.marks}
            subjectErrors={subjectErrors}
            onChange={handleSubjectChange}
          />

          {enteredCount < FIXED_SUBJECTS.length && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-800">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Only {enteredCount} of {FIXED_SUBJECTS.length} subjects have marks entered. This profile will be saved as <strong>Incomplete</strong> until all six subjects have valid marks.
              </span>
            </div>
          )}
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={closeFormModal}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="student-form"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Save className="w-4 h-4" />
            Save Student
          </button>
        </div>
      </div>
    </div>
  );
}
