import { FIXED_SUBJECTS, DEFAULT_MAX_MARKS } from './calculations.js';

/**
 * Validates student form data (details + 6 subject marks) and checks Student ID uniqueness.
 * Returns { isValid, errors, subjectErrors, sanitizedMarks }.
 */
export function validateStudentForm(formData, existingStudents = [], editingInternalId = null) {
  const errors = {};
  const subjectErrors = {};
  const sanitizedMarks = {};

  const name = (formData.name || '').trim();
  const studentId = (formData.studentId || '').trim();

  if (!name) {
    errors.name = 'Student name is required.';
  } else if (name.length < 2) {
    errors.name = 'Student name must be at least 2 characters.';
  }

  if (!studentId) {
    errors.studentId = 'Student ID is required.';
  } else {
    const duplicate = existingStudents.find(
      (s) =>
        s.id !== editingInternalId &&
        s.studentId.trim().toLowerCase() === studentId.toLowerCase()
    );
    if (duplicate) {
      errors.studentId = `Student ID "${studentId}" already belongs to ${duplicate.name}.`;
    }
  }

  FIXED_SUBJECTS.forEach((subject) => {
    const raw = formData.marks?.[subject] || { obtained: '', max: DEFAULT_MAX_MARKS };
    const rawObtained = raw.obtained === null || raw.obtained === undefined ? '' : String(raw.obtained).trim();
    const rawMax = raw.max === null || raw.max === undefined || String(raw.max).trim() === ''
      ? String(DEFAULT_MAX_MARKS)
      : String(raw.max).trim();

    const maxNum = Number(rawMax);
    let subjErr = '';

    if (!Number.isFinite(maxNum) || maxNum <= 0) {
      subjErr = 'Maximum marks must be greater than 0.';
    }

    if (rawObtained === '') {
      // Empty marks are allowed (saved as incomplete) and NEVER treated as 0
      sanitizedMarks[subject] = {
        obtained: null,
        max: Number.isFinite(maxNum) && maxNum > 0 ? maxNum : DEFAULT_MAX_MARKS,
      };
      if (subjErr) {
        subjectErrors[subject] = subjErr;
      }
      return;
    }

    const obtNum = Number(rawObtained);
    if (!Number.isFinite(obtNum)) {
      subjErr = 'Enter a valid numeric mark.';
    } else if (obtNum < 0) {
      subjErr = 'Marks cannot be negative.';
    } else if (Number.isFinite(maxNum) && maxNum > 0 && obtNum > maxNum) {
      subjErr = `Obtained marks (${obtNum}) cannot exceed maximum (${maxNum}).`;
    }

    if (subjErr) {
      subjectErrors[subject] = subjErr;
    } else {
      sanitizedMarks[subject] = {
        obtained: obtNum,
        max: maxNum,
      };
    }
  });

  const isValid = Object.keys(errors).length === 0 && Object.keys(subjectErrors).length === 0;

  return {
    isValid,
    errors,
    subjectErrors,
    sanitizedStudent: {
      name,
      studentId,
      className: (formData.className || '').trim(),
      section: (formData.section || '').trim(),
      academicYear: (formData.academicYear || '').trim(),
      remarks: (formData.remarks || '').trim(),
      marks: sanitizedMarks,
    },
  };
}
