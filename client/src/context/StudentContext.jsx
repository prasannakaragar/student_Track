import React, { createContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  SEEDED_FLAG_KEY,
  generateId,
  loadStudentsFromStorage,
  saveStudentsToStorage,
  clearStudentsStorage,
  loadSettingsFromStorage,
  saveSettingsToStorage,
} from '../utils/storage.js';
import { createDemoStudents } from '../utils/demoData.js';

export const StudentContext = createContext(null);

export function StudentProvider({ children }) {
  const [students, setStudents] = useState([]);
  const [settings, setSettings] = useState(() => loadSettingsFromStorage());
  const [isLoaded, setIsLoaded] = useState(false);
  const [storageWarning, setStorageWarning] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [apiStatus, setApiStatus] = useState({ connected: false, checked: false });

  // Global Add/Edit modal state so Header or any page can open it directly
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const dismissToast = useCallback((toastId) => {
    setToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Load initial student records from localStorage (seed 20 sample students if empty & not yet seeded)
  useEffect(() => {
    const { students: initialStudents, error } = loadStudentsFromStorage();
    const alreadySeeded = window.localStorage.getItem(SEEDED_FLAG_KEY) === '1';

    if (!alreadySeeded && initialStudents.length === 0 && !error) {
      const seededStudents = createDemoStudents();
      saveStudentsToStorage(seededStudents);
      window.localStorage.setItem(SEEDED_FLAG_KEY, '1');
      setStudents(seededStudents);
      setIsLoaded(true);
      return;
    }

    if (initialStudents.length > 0 && !alreadySeeded) {
      window.localStorage.setItem(SEEDED_FLAG_KEY, '1');
    }

    setStudents(initialStudents);
    if (error) {
      setStorageWarning(error);
    }
    setIsLoaded(true);
  }, []);

  // Persist students whenever state changes after initial load
  useEffect(() => {
    if (!isLoaded) return;
    saveStudentsToStorage(students);
  }, [students, isLoaded]);

  // Persist settings whenever updated
  useEffect(() => {
    saveSettingsToStorage(settings);
  }, [settings]);

  // Optional non-blocking check against Express API health endpoint
  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => {
        const isJson = res.headers.get('content-type')?.includes('application/json');
        return res.ok && isJson ? res.json() : null;
      })
      .then((data) => {
        if (!active) return;
        setApiStatus({ connected: Boolean(data?.status === 'ok'), checked: true });
      })
      .catch(() => {
        if (!active) return;
        setApiStatus({ connected: false, checked: true });
      });
    return () => {
      active = false;
    };
  }, []);

  const addStudent = useCallback(
    (sanitizedStudent) => {
      const now = new Date().toISOString();
      const newRecord = {
        ...sanitizedStudent,
        id: generateId(),
        isDemo: false,
        createdAt: now,
        updatedAt: now,
      };
      setStudents((prev) => [newRecord, ...prev]);
      notify(`Added student ${newRecord.name} (${newRecord.studentId}).`, 'success');
      return newRecord;
    },
    [notify]
  );

  const updateStudent = useCallback(
    (internalId, sanitizedStudent) => {
      const now = new Date().toISOString();
      setStudents((prev) =>
        prev.map((student) =>
          student.id === internalId
            ? {
                ...student,
                ...sanitizedStudent,
                updatedAt: now,
              }
            : student
        )
      );
      notify(`Updated records for ${sanitizedStudent.name}.`, 'success');
    },
    [notify]
  );

  const deleteStudent = useCallback(
    (internalId) => {
      const target = students.find((s) => s.id === internalId);
      setStudents((prev) => prev.filter((s) => s.id !== internalId));
      if (target) {
        notify(`Deleted student ${target.name} (${target.studentId}).`, 'info');
      }
    },
    [students, notify]
  );

  const importStudents = useCallback(
    (newRecords) => {
      setStudents((prev) => [...newRecords, ...prev]);
      notify(
        `Imported ${newRecords.length} student ${newRecords.length === 1 ? 'record' : 'records'} successfully.`,
        'success'
      );
    },
    [notify]
  );

  const clearAllStudents = useCallback(() => {
    setStudents([]);
    clearStudentsStorage();
    notify('All student records have been cleared from local storage.', 'info');
  }, [notify]);

  const loadDemoData = useCallback(() => {
    const demoRecords = createDemoStudents();
    const existingIds = new Set(students.map((s) => s.studentId.trim().toLowerCase()));
    const nonConflicting = demoRecords.filter(
      (d) => !existingIds.has(d.studentId.trim().toLowerCase())
    );
    if (nonConflicting.length === 0) {
      notify('Demo students are already present in your list.', 'info');
      return;
    }
    window.localStorage.setItem(SEEDED_FLAG_KEY, '1');
    setStudents((prev) => [...nonConflicting, ...prev]);
    notify(`Loaded ${nonConflicting.length} sample demo students.`, 'success');
  }, [students, notify]);

  const removeDemoData = useCallback(() => {
    const demoCount = students.filter((s) => s.isDemo).length;
    if (demoCount === 0) {
      notify('No demo records found.', 'info');
      return;
    }
    setStudents((prev) => prev.filter((s) => !s.isDemo));
    notify(`Removed ${demoCount} sample demo ${demoCount === 1 ? 'record' : 'records'}.`, 'info');
  }, [students, notify]);

  const updateAppName = useCallback(
    (newName) => {
      const trimmed = (newName || '').trim() || 'Student Track';
      setSettings((prev) => ({ ...prev, appName: trimmed }));
      notify('Application settings saved.', 'success');
    },
    [notify]
  );

  const openAddModal = useCallback(() => {
    setEditingStudent(null);
    setIsFormOpen(true);
  }, []);

  const openEditModal = useCallback((student) => {
    setEditingStudent(student);
    setIsFormOpen(true);
  }, []);

  const closeFormModal = useCallback(() => {
    setIsFormOpen(false);
    setEditingStudent(null);
  }, []);

  const hasDemoStudents = useMemo(() => students.some((s) => s.isDemo), [students]);

  const value = useMemo(
    () => ({
      students,
      settings,
      isLoaded,
      storageWarning,
      apiStatus,
      hasDemoStudents,
      toasts,
      dismissToast,
      notify,
      addStudent,
      updateStudent,
      deleteStudent,
      importStudents,
      clearAllStudents,
      loadDemoData,
      removeDemoData,
      updateAppName,
      isFormOpen,
      editingStudent,
      openAddModal,
      openEditModal,
      closeFormModal,
    }),
    [
      students,
      settings,
      isLoaded,
      storageWarning,
      apiStatus,
      hasDemoStudents,
      toasts,
      dismissToast,
      notify,
      addStudent,
      updateStudent,
      deleteStudent,
      importStudents,
      clearAllStudents,
      loadDemoData,
      removeDemoData,
      updateAppName,
      isFormOpen,
      editingStudent,
      openAddModal,
      openEditModal,
      closeFormModal,
    ]
  );

  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}
