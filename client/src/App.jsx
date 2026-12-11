import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { StudentProvider } from './context/StudentContext.jsx';
import { useStudents } from './hooks/useStudents.js';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import StudentForm from './components/StudentForm.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Students from './pages/Students.jsx';
import StudentProfile from './pages/StudentProfile.jsx';
import Analytics from './pages/Analytics.jsx';
import TopPerformers from './pages/TopPerformers.jsx';
import Settings from './pages/Settings.jsx';

function getPageMeta(pathname) {
  if (pathname === '/') {
    return {
      title: 'Dashboard',
      description: 'Class overview, subject averages, and top-performing students',
    };
  }
  if (pathname === '/students') {
    return {
      title: 'Students',
      description: 'Manage student profiles, search records, and update subject marks',
    };
  }
  if (pathname.startsWith('/students/')) {
    return {
      title: 'Student Profile',
      description: 'Individual academic summary, subject breakdown, and insights',
    };
  }
  if (pathname === '/analytics') {
    return {
      title: 'Performance Analysis',
      description: 'Grade distribution, subject comparisons, and class performance metrics',
    };
  }
  if (pathname === '/top-performers') {
    return {
      title: 'Top Performers',
      description: 'Official class leaderboard ranked by overall percentage',
    };
  }
  if (pathname === '/settings') {
    return {
      title: 'Settings',
      description: 'Application configuration, JSON/CSV exports, and local data management',
    };
  }
  return {
    title: 'Dashboard',
    description: 'Student progress and marks analytics',
  };
}

function AppShell() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const { storageWarning } = useStudents();
  const meta = getPageMeta(pathname);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Header
          title={meta.title}
          description={meta.description}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          {storageWarning && (
            <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{storageWarning}</span>
            </div>
          )}

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/students/:id" element={<StudentProfile />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/top-performers" element={<TopPerformers />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <StudentForm />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <StudentProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </StudentProvider>
  );
}
