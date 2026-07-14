import { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, LogOut, CalendarDays, Settings, Menu, X, GraduationCap } from 'lucide-react';

const navItems = {
  admin: [
    { label: 'Scheduler Engine', icon: Settings, href: '/admin' },
  ],
  rep: [
    { label: 'Course Preferences', icon: CalendarDays, href: '/rep' },
  ],
};

export default function DashboardLayout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const items = navItems[user?.role] || [];
  const roleLabel = user?.role === 'admin' ? 'Administrator' : `Year ${user?.year} · Batch ${user?.batch}`;

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* ── Sidebar (desktop) ────────────────────── */}
      <aside className="hidden md:flex md:w-64 flex-col bg-white border-r border-gray-200 shadow-sm">
        {/* Brand */}
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-gray-200">
          <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            AS
          </div>
          <span className="text-[15px] font-bold text-gray-900 tracking-tight">AssessScheduler</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="px-3 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-widest">Navigation</p>
          {items.map(item => {
            const active = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-100 group
                  ${active
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
              >
                <item.icon className={`h-[18px] w-[18px] flex-shrink-0 ${active ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer / user info */}
        <div className="px-4 py-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
              {user?.username?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{user?.username}</p>
              <p className="text-xs text-gray-400 truncate">{roleLabel}</p>
            </div>
            <button
              onClick={logout}
              title="Sign out"
              className="text-gray-400 hover:text-red-500 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile Sidebar Overlay ─────────────── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 inset-y-0 w-64 bg-white flex flex-col border-r border-gray-200 shadow-xl">
            <div className="flex h-16 items-center justify-between px-5 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">AS</div>
                <span className="text-[15px] font-bold text-gray-900">AssessScheduler</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-0.5">
              {items.map(item => {
                const active = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                      ${active ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}
                  >
                    <item.icon className={`h-[18px] w-[18px] ${active ? 'text-blue-600' : 'text-gray-400'}`} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="px-4 py-4 border-t border-gray-200">
              <button onClick={logout} className="flex w-full items-center gap-2 text-sm font-medium text-red-600">
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ── Main Content Area ─────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <header className="md:hidden bg-white border-b border-gray-200 flex h-14 items-center justify-between px-4 flex-shrink-0">
          <button onClick={() => setMobileOpen(true)} className="text-gray-500 hover:text-gray-700">
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-base font-bold text-gray-900">AssessScheduler</span>
          <button onClick={logout} className="text-xs font-medium text-red-600">Sign out</button>
        </header>

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 focus:outline-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 animate-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
