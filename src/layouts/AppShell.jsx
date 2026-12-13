import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Calendar,
  Users,
  BarChart3,
  Settings,
  Search,
  Bell,
  HelpCircle,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Projects', path: '/projects', icon: FolderKanban },
  { name: 'Tasks', path: '/dashboard', icon: CheckSquare },
  { name: 'Calendar', path: '/dashboard', icon: Calendar },
  { name: 'Team', path: '/dashboard', icon: Users },
  { name: 'Reports', path: '/dashboard', icon: BarChart3 },
  { name: 'Settings', path: '/profile', icon: Settings },
];

export default function AppShell({ children, pageTitle = 'Dashboard' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const SidebarContent = ({ onClose }) => (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5 border-r border-[#E6E8F0]">
      <div>
        {/* Brand Logo */}
        <div className="flex items-center justify-between px-2 mb-7">
          <Link to="/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B4FE9] text-white font-bold shadow-sm">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-[#1E202C]">prodexa</span>
          </Link>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden rounded-lg p-1.5 text-[#6E7180] hover:bg-[#F5F6FA]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path && item.name === pageTitle;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#EEF0FF] text-[#5B4FE9] font-semibold'
                    : 'text-[#6E7180] hover:bg-[#F5F6FA] hover:text-[#1E202C]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#5B4FE9]' : 'text-[#6E7180]'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Upgrade Card */}
      <div className="mt-6 rounded-2xl bg-[#F5F6FA] p-3.5 border border-[#E6E8F0]">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E202C] mb-1">
          <Sparkles className="w-3.5 h-3.5 text-[#5B4FE9]" />
          <span>Upgrade to Pro</span>
        </div>
        <p className="text-[11px] text-[#6E7180] mb-3 leading-relaxed">
          Unlock more features & analytics
        </p>
        <button className="w-full rounded-lg bg-[#5B4FE9] py-2 text-xs font-semibold text-white hover:bg-[#4A3ED6] transition cursor-pointer">
          Upgrade
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F6FA] text-[#1E202C]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0">
        <div className="fixed top-0 left-0 h-screen w-60">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer Sidebar (Screen 12 style) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">
            <SidebarContent onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-[#E6E8F0] px-4 lg:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-[#1E202C] hover:bg-[#F5F6FA] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative w-full">
              <Search className="w-4 h-4 text-[#6E7180] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search anything..."
                className="w-full rounded-xl bg-[#F5F6FA] pl-10 pr-4 py-2 text-sm text-[#1E202C] placeholder-[#6E7180] border border-transparent focus:border-[#5B4FE9] focus:bg-white focus:outline-none transition"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button className="rounded-xl p-2 text-[#6E7180] hover:bg-[#F5F6FA] transition cursor-pointer">
              <Bell className="w-4 h-4" />
            </button>
            <button className="hidden sm:inline-flex rounded-xl p-2 text-[#6E7180] hover:bg-[#F5F6FA] transition cursor-pointer">
              <HelpCircle className="w-4 h-4" />
            </button>
            <Link
              to="/profile"
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-[#F5F6FA] transition"
            >
              <div className="h-8 w-8 rounded-full bg-[#EEF0FF] text-[#5B4FE9] font-bold text-xs flex items-center justify-center border border-[#5B4FE9]/20">
                RK
              </div>
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7">{children}</main>
      </div>
    </div>
  );
}