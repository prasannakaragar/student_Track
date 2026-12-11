import {
  FIXED_SUBJECTS,
  DEFAULT_MAX_MARKS,
  calculateTotalObtainedMarks,
  calculateTotalMaximumMarks,
  calculateOverallPercentage,
  calculateGrade,
  calculatePerformanceStatus,
  isStudentComplete,
} from './calculations.js';
import { generateId } from './storage.js';

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exports student records as a structured JSON file.
 */
export function exportStudentsToJSON(students) {
  const payload = {
    exportedAt: new Date().toISOString(),
    application: 'Student Track',
    version: '1.0.0',
    recordCount: students.length,
    students,
  };
  const dateStr = new Date().toISOString().slice(0, 10);
  triggerDownload(
    JSON.stringify(payload, null, 2),
    `student-records-${dateStr}.json`,
    'application/json;charset=utf-8;'
  );
}

function escapeCSV(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports all student details and subject marks as a clean CSV file.
 */
export function exportStudentsToCSV(students) {
  const headers = [
    'Student ID',
    'Student Name',
    'Class',
    'Section',
    'Academic Year',
    ...FIXED_SUBJECTS.flatMap((s) => [`${s} (Obtained)`, `${s} (Max)`]),
    'Total Obtained',
    'Total Maximum',
    'Overall Percentage',
    'Grade',
    'Performance Status',
    'Profile Complete',
    'Remarks',
  ];

  const rows = students.map((student) => {
    const complete = isStudentComplete(student);
    const totalObt = calculateTotalObtainedMarks(student);
    const totalMax = calculateTotalMaximumMarks(student);
    const pct = calculateOverallPercentage(student);
    const grade = calculateGrade(pct);
    const status = calculatePerformanceStatus(pct);

    const subjectCells = FIXED_SUBJECTS.flatMap((subj) => {
      const entry = student.marks?.[subj];
      if (!entry) return ['', DEFAULT_MAX_MARKS];
      return [
        entry.obtained === null || entry.obtained === undefined ? '' : entry.obtained,
        entry.max ?? DEFAULT_MAX_MARKS,
      ];
    });

    return [
      student.studentId,
      student.name,
      student.className || '',
      student.section || '',
      student.academicYear || '',
      ...subjectCells,
      complete ? totalObt : `${totalObt} (partial)`,
      totalMax,
      pct !== null ? `${pct}%` : 'Incomplete',
      grade || 'N/A',
      status,
      complete ? 'Yes' : 'No',
      student.remarks || '',
    ].map(escapeCSV);
  });

  const csvContent = [headers.map(escapeCSV).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const dateStr = new Date().toISOString().slice(0, 10);
  triggerDownload(csvContent, `student-marks-${dateStr}.csv`, 'text/csv;charset=utf-8;');
}

/**
 * Validates and parses an imported JSON payload without overwriting existing records.
 * Accepts either `{ students: [...] }` or a top-level array `[...]`.
 */
export function validateAndParseImportedJSON(rawText, existingStudents = []) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'The selected file does not contain valid JSON syntax.',
      importedStudents: [],
    };
  }

  const candidateList = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray(parsed.students)
    ? parsed.students
    : null;

  if (!candidateList) {
    return {
      ok: false,
      error: 'Invalid JSON structure. Expected an array of students or an object with a "students" array.',
      importedStudents: [],
    };
  }

  if (candidateList.length === 0) {
    return {
      ok: false,
      error: 'The imported JSON file contains zero student records.',
      importedStudents: [],
    };
  }

  const existingIds = new Set(existingStudents.map((s) => s.studentId.trim().toLowerCase()));
  const seenInImport = new Set();
  const validRecords = [];
  const validationErrors = [];

  candidateList.forEach((item, index) => {
    const rowLabel = `Record #${index + 1}`;
    if (!item || typeof item !== 'object') {
      validationErrors.push(`${rowLabel}: must be a JSON object.`);
      return;
    }

    const name = typeof item.name === 'string' ? item.name.trim() : '';
    const studentId = typeof item.studentId === 'string' ? item.studentId.trim() : '';

    if (!name) {
      validationErrors.push(`${rowLabel}: missing required "name".`);
      return;
    }
    if (!studentId) {
      validationErrors.push(`${rowLabel} (${name}): missing required "studentId".`);
      return;
    }

    const normalizedId = studentId.toLowerCase();
    if (existingIds.has(normalizedId)) {
      validationErrors.push(`${rowLabel} (${studentId}): Student ID already exists in current records.`);
      return;
    }
    if (seenInImport.has(normalizedId)) {
      validationErrors.push(`${rowLabel} (${studentId}): duplicate Student ID inside the imported file.`);
      return;
    }

    if (!item.marks || typeof item.marks !== 'object') {
      validationErrors.push(`${rowLabel} (${studentId}): missing "marks" object.`);
      return;
    }

    const sanitizedMarks = {};
    let marksValid = true;

    for (const subject of FIXED_SUBJECTS) {
      const entry = item.marks[subject];
      if (!entry || typeof entry !== 'object') {
        validationErrors.push(`${rowLabel} (${studentId}): missing subject "${subject}".`);
        marksValid = false;
        break;
      }

      const max = entry.max === undefined ? DEFAULT_MAX_MARKS : entry.max;
      if (typeof max !== 'number' || !Number.isFinite(max) || max <= 0) {
        validationErrors.push(`${rowLabel} (${studentId}): invalid max marks for ${subject}.`);
        marksValid = false;
        break;
      }

      if (entry.obtained === null || entry.obtained === undefined || entry.obtained === '') {
        sanitizedMarks[subject] = { obtained: null, max };
      } else if (
        typeof entry.obtained !== 'number' ||
        !Number.isFinite(entry.obtained) ||
        entry.obtained < 0 ||
        entry.obtained > max
      ) {
        validationErrors.push(
          `${rowLabel} (${studentId}): invalid obtained marks (${entry.obtained}) for ${subject} (must be 0 to ${max}).`
        );
        marksValid = false;
        break;
      } else {
        sanitizedMarks[subject] = { obtained: entry.obtained, max };
      }
    }

    if (!marksValid) return;

    seenInImport.add(normalizedId);
    validRecords.push({
      id: generateId(),
      studentId,
      name,
      className: typeof item.className === 'string' ? item.className.trim() : '',
      section: typeof item.section === 'string' ? item.section.trim() : '',
      academicYear: typeof item.academicYear === 'string' ? item.academicYear.trim() : '',
      remarks: typeof item.remarks === 'string' ? item.remarks.trim() : '',
      isDemo: Boolean(item.isDemo),
      marks: sanitizedMarks,
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  });

  if (validationErrors.length > 0) {
    const preview = validationErrors.slice(0, 4).join(' ');
    const extra = validationErrors.length > 4 ? ` (+${validationErrors.length - 4} more issues)` : '';
    return {
      ok: false,
      error: `Import cancelled — no existing records were modified. ${preview}${extra}`,
      importedStudents: [],
    };
  }

  return {
    ok: true,
    error: null,
    importedStudents: validRecords,
  };
}
