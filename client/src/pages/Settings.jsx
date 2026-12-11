import React, { useState, useRef } from 'react';
import {
  Upload,
  Trash2,
  FileJson,
  FileSpreadsheet,
  HardDrive,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  Database,
  Server,
} from 'lucide-react';
import { useStudents } from '../hooks/useStudents.js';
import { FIXED_SUBJECTS, DEFAULT_MAX_MARKS } from '../utils/calculations.js';
import {
  exportStudentsToJSON,
  exportStudentsToCSV,
  validateAndParseImportedJSON,
} from '../utils/exportUtils.js';
import { STORAGE_KEY } from '../utils/storage.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

export default function Settings() {
  const {
    students,
    settings,
    apiStatus,
    hasDemoStudents,
    updateAppName,
    importStudents,
    clearAllStudents,
    loadDemoData,
    removeDemoData,
    notify,
  } = useStudents();

  const [appNameInput, setAppNameInput] = useState(settings.appName);
  const [importFeedback, setImportFeedback] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const fileInputRef = useRef(null);

  const handleSaveName = (e) => {
    e.preventDefault();
    updateAppName(appNameInput);
  };

  const handleExportJSON = () => {
    if (students.length === 0) {
      notify('No student records to export.', 'info');
      return;
    }
    exportStudentsToJSON(students);
    notify('Exported student records as JSON.', 'success');
  };

  const handleExportCSV = () => {
    if (students.length === 0) {
      notify('No student records to export.', 'info');
      return;
    }
    exportStudentsToCSV(students);
    notify('Exported student marks as CSV.', 'success');
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = validateAndParseImportedJSON(text, students);
      if (!result.ok) {
        setImportFeedback({ type: 'error', message: result.error });
        notify('Import failed validation. Check details on Settings page.', 'error');
        return;
      }

      importStudents(result.importedStudents);
      setImportFeedback({
        type: 'success',
        message: `Successfully imported ${result.importedStudents.length} ${
          result.importedStudents.length === 1 ? 'record' : 'records'
        } from "${file.name}".`,
      });
    } catch {
      setImportFeedback({
        type: 'error',
        message: 'Could not read the selected file. Please ensure it is a valid UTF-8 JSON file.',
      });
    }
  };

  const handleConfirmClear = () => {
    clearAllStudents();
    setConfirmClearOpen(false);
    setImportFeedback(null);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* General Settings */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900">Application Settings</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          General configuration and academic structure
        </p>

        <form onSubmit={handleSaveName} className="mt-4 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="app-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Application Name
            </label>
            <input
              id="app-name"
              type="text"
              value={appNameInput}
              onChange={(e) => setAppNameInput(e.target.value)}
              placeholder="Student Track"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div className="sm:self-end">
            <button
              type="submit"
              className="w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Save Name
            </button>
          </div>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 mb-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <span>Fixed Subjects (Read-only)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {FIXED_SUBJECTS.map((subject) => (
                <span
                  key={subject}
                  className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2">Default Maximum Marks</p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-800">
              {DEFAULT_MAX_MARKS} Marks per subject
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Individual subject maximum marks can still be customized per student.
            </p>
          </div>
        </div>
      </div>

      {/* Data Storage & Backend Status */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 shrink-0">
            <HardDrive className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Browser Local Storage</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              All student records are persisted automatically in your current browser&apos;s{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-[11px]">
                localStorage
              </code>{' '}
              under the key{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-mono text-[11px]">
                {STORAGE_KEY}
              </code>
              . No external database is used, and records stay private to this browser.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <Server className="w-4 h-4 text-slate-400" />
            <span>Express Backend API (`/api/health`):</span>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium border ${
              apiStatus.connected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                apiStatus.connected ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {apiStatus.connected ? 'Connected' : 'Offline (Frontend runs standalone)'}
          </span>
        </div>
      </div>

      {/* Export & Import */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Export &amp; Import Data</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Back up your student records, share spreadsheets, or restore from a JSON backup
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={handleExportJSON}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <FileJson className="w-4 h-4 text-indigo-600" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-indigo-200 bg-indigo-50 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {importFeedback && (
          <div
            className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs ${
              importFeedback.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {importFeedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <span>{importFeedback.message}</span>
          </div>
        )}
      </div>

      {/* Optional Sample Demo Data */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-slate-100 text-slate-600 shrink-0">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Sample Demo Data</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Load 20 sample students (8 toppers, 8 middle, 2 just pass, 2 fail) or remove demo entries anytime.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={loadDemoData}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Load Demo Data
          </button>
          {hasDemoStudents && (
            <button
              type="button"
              onClick={removeDemoData}
              className="px-3.5 py-2 rounded-lg border border-amber-200 bg-amber-50 text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors"
            >
              Remove Demo Data
            </button>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-xl border border-rose-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-rose-700">Clear All Student Records</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Permanently remove all {students.length} saved student{' '}
            {students.length === 1 ? 'record' : 'records'} from browser localStorage.
          </p>
        </div>
        <button
          type="button"
          disabled={students.length === 0}
          onClick={() => setConfirmClearOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
        >
          <Trash2 className="w-4 h-4" />
          Clear All Data
        </button>
      </div>

      <ConfirmDialog
        isOpen={confirmClearOpen}
        title="Clear All Student Records"
        message={`This will permanently delete all ${students.length} student records stored in your browser. Export a JSON backup first if you want to keep a copy.`}
        confirmLabel="Yes, Clear All Data"
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
}
