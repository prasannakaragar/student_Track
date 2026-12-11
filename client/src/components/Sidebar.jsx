import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Trophy,
  Settings,
  GraduationCap,
  X,
  HardDrive,
} from 'lucide-react';
import { useStudents } from '../hooks/useStudents.js';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/students', label: 'Students', icon: Users },
  { to: '/analytics', label: 'Performance Analysis', icon: BarChart3 },
  { to: '/top-performers', label: 'Top Performers', icon: Trophy },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isMobileOpen, onCloseMobile }) {
  const { settings, students } = useStudents();

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{settings.appName}</p>
              <p className="text-[11px] text-slate-500 truncate">Progress Analytics</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Storage Footer */}
        <div className="p-4 border-t border-slate-100 shrink-0">
          <div className="rounded-lg bg-slate-50 border border-slate-200/70 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <HardDrive className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>Local Browser Storage</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
              {students.length} {students.length === 1 ? 'record' : 'records'} saved privately in this browser.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
