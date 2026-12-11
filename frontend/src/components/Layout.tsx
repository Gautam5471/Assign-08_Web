import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  Github,
  History,
  Home,
  Menu,
  Satellite,
  X,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Home },
  { to: '/dashboard', label: 'Intelligence Dashboard', icon: Compass },
  { to: '/history', label: 'Analysis History', icon: History },
  { to: '/about', label: 'About & Methodology', icon: BookOpen },
];

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#080D16] text-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#0F172A] border-r border-slate-800/80 shrink-0">
        <div className="p-5 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-[#10B981]">
            <Satellite className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-sm tracking-tight text-[#F8FAFC]">
              TerraDrishti AI
            </div>
            <div className="text-[11px] text-[#94A3B8]">
              Earth Intelligence
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-500/15 text-[#10B981] border border-emerald-500/30'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800/80 text-xs text-[#94A3B8] space-y-2">
          <div className="flex items-center justify-between">
            <span>Module</span>
            <span className="text-[#10B981] font-medium">Agriculture</span>
          </div>
          <a
            href="https://github.com/Gautam5471/terradrishti-ai"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-[#94A3B8] hover:text-[#38BDF8] transition-colors pt-1"
          >
            <Github className="w-4 h-4" />
            <span>GitHub Repository</span>
          </a>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 bg-[#0F172A] border-r border-slate-800 flex flex-col z-10">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Satellite className="w-5 h-5 text-[#10B981]" />
                <span className="font-semibold text-sm">TerraDrishti AI</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 text-[#94A3B8] hover:text-white"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? 'bg-emerald-500/15 text-[#10B981]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-[#0F172A]/80 backdrop-blur border-b border-slate-800/80 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-md text-[#94A3B8] hover:text-white hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-[#F8FAFC]">
              {NAV_ITEMS.find((i) => i.to === location.pathname)?.label ||
                'TerraDrishti AI'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
            <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-slate-800/90 border border-slate-700/70">
              Sentinel-2 L2A + Open-Meteo + Gemini
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
