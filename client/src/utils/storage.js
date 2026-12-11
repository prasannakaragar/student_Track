import { FIXED_SUBJECTS, DEFAULT_MAX_MARKS } from './calculations.js';

export const STORAGE_KEY = 'student_progress_tracker_students';
export const SETTINGS_STORAGE_KEY = 'student_progress_tracker_settings';
export const SEEDED_FLAG_KEY = 'student_progress_tracker_seeded';

export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const DEFAULT_SETTINGS = {
  appName: 'Student Track',
};

/**
 * Normalizes a single student record so all 6 fixed subjects have a consistent shape.
 */
export function normalizeStudentRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.name !== 'string' || !raw.name.trim()) return null;
  if (typeof raw.studentId !== 'string' || !raw.studentId.trim()) return null;

  const marks = {};
  for (const subject of FIXED_SUBJECTS) {
    const entry = raw.marks?.[subject];
    const max =
      entry && typeof entry.max === 'number' && Number.isFinite(entry.max) && entry.max > 0
        ? entry.max
        : DEFAULT_MAX_MARKS;

    let obtained = null;
    if (
      entry &&
      entry.obtained !== null &&
      entry.obtained !== undefined &&
      entry.obtained !== '' &&
      typeof entry.obtained === 'number' &&
      Number.isFinite(entry.obtained) &&
      entry.obtained >= 0 &&
      entry.obtained <= max
    ) {
      obtained = entry.obtained;
    }

    marks[subject] = { obtained, max };
  }

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : generateId(),
    studentId: raw.studentId.trim(),
    name: raw.name.trim(),
    className: typeof raw.className === 'string' ? raw.className.trim() : '',
    section: typeof raw.section === 'string' ? raw.section.trim() : '',
    academicYear: typeof raw.academicYear === 'string' ? raw.academicYear.trim() : '',
    remarks: typeof raw.remarks === 'string' ? raw.remarks.trim() : '',
    isDemo: Boolean(raw.isDemo),
    marks,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

/**
 * Loads students from localStorage gracefully, handling corrupted JSON or invalid entries.
 */
export function loadStudentsFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { students: [], error: null };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { students: [], error: 'Stored student data was invalid and could not be loaded.' };
    }
    const normalized = parsed.map(normalizeStudentRecord).filter(Boolean);
    return { students: normalized, error: null };
  } catch {
    return {
      students: [],
      error: 'Saved browser storage data appears corrupted. Starting with an empty list.',
    };
  }
}

/**
 * Saves students array to localStorage.
 */
export function saveStudentsToStorage(students) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears all student records from localStorage.
 */
export function clearStudentsStorage() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function loadSettingsFromStorage() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    const merged = {
      ...DEFAULT_SETTINGS,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
    };
    if (merged.appName === 'ScholarTrack') {
      merged.appName = DEFAULT_SETTINGS.appName;
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettingsToStorage(settings) {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}
