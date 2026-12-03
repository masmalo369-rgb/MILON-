import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Menu,
  Search,
  Sparkles,
  X,
  ArrowUpRight,
  AlertTriangle,
  Clock,
  Settings,
} from 'lucide-react';
import type { NavSection, PriorityActionItem, SearchResultItem } from '../types';

interface TopNavProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  notifications: PriorityActionItem[];
  onToggleMobileMenu: () => void;
}

const PRIMARY_NAV: Array<{ id: NavSection; label: string }> = [
  { id: 'overview', label: 'Dashboard' },
  { id: 'leads', label: 'Leads' },
  { id: 'customers', label: 'Customers' },
  { id: 'projects', label: 'Projects' },
  { id: 'quotations', label: 'Quotations' },
  { id: 'finance', label: 'Finance' },
  { id: 'activities', label: 'Activities' },
  { id: 'ai-assistant', label: 'AI Insights' },
];

const MORE_NAV: Array<{ id: NavSection; label: string }> = [
  { id: 'design-studio', label: 'Design Studio' },
  { id: 'employees', label: 'Employees' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'reports', label: 'Reports' },
  { id: 'documents', label: 'Documents' },
  { id: 'settings', label: 'Settings' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onNavigate,
  notifications,
  onToggleMobileMenu,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchOpen(false);
      if (moreRef.current && !moreRef.current.contains(target)) setMoreOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as SearchResultItem[];
          setSearchResults(data);
          setSearchOpen(true);
        }
      } catch {
        // ignore transient errors
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const isMoreActive = MORE_NAV.some((item) => item.id === activeSection);

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#080F20]/95 backdrop-blur-xl border-b border-[#397DFF]/15 px-4 lg:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile toggle + BISWAZ AI Brand */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label="Toggle navigation drawer"
          className="lg:hidden p-2 rounded-lg text-[#A8B7D5] hover:text-[#F5F7FF] hover:bg-[#14264A] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#397DFF] via-[#16B9FF] to-[#925BFF] p-[1px] shadow-[0_0_18px_rgba(22,185,255,0.28)]">
            <div className="w-full h-full rounded-[11px] bg-[#080F20] flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#16B9FF]" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M4 20V8l8-4 8 4v12" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 20v-7h6v7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 4v5" stroke="#925BFF" strokeLinecap="round" />
              </svg>
            </div>
          </div>
          <div className="leading-tight whitespace-nowrap">
            <span className="font-display font-bold text-base tracking-tight text-[#F5F7FF] block">
              BISWAZ <span className="text-[#16B9FF]">AI</span>
            </span>
            <span className="hidden sm:block text-[10px] tracking-wider text-[#A8B7D5]/80">
              Interior &amp; Home Plan
            </span>
          </div>
        </button>
      </div>

      {/* Center: Primary Navigation Links */}
      <nav className="hidden xl:flex items-center gap-1 min-w-0">
        {PRIMARY_NAV.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative px-3 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'text-[#F5F7FF] bg-[#14264A]/80'
                  : 'text-[#A8B7D5] hover:text-[#F5F7FF] hover:bg-[#14264A]/40'
              }`}
            >
              {item.id === 'ai-assistant' && <Sparkles className="w-3.5 h-3.5 text-[#925BFF]" />}
              <span>{item.label}</span>
              {active && (
                <span className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-gradient-to-r from-[#397DFF] to-[#16B9FF]" />
              )}
            </button>
          );
        })}

        {/* More Dropdown */}
        <div className="relative" ref={moreRef}>
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className={`px-3 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 ${
              isMoreActive
                ? 'text-[#F5F7FF] bg-[#14264A]/80'
                : 'text-[#A8B7D5] hover:text-[#F5F7FF] hover:bg-[#14264A]/40'
            }`}
          >
            <span>More</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
          </button>

          {moreOpen && (
            <div className="absolute left-0 mt-2 w-48 rounded-xl bg-[#14264A] border border-[#397DFF]/25 shadow-2xl py-1.5 z-50">
              {MORE_NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMoreOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-[13px] transition-colors flex items-center justify-between ${
                    activeSection === item.id
                      ? 'bg-[#397DFF]/20 text-[#16B9FF] font-medium'
                      : 'text-[#A8B7D5] hover:bg-[#192F5B] hover:text-[#F5F7FF]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Right: Global Search, Notifications, Admin Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Global Search */}
        <div className="relative" ref={searchRef}>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[#A8B7D5] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => {
                if (searchResults.length > 0) setSearchOpen(true);
              }}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search leads, clients, projects..."
              aria-label="Global CRM search"
              className="w-40 sm:w-56 lg:w-64 pl-9 pr-7 py-1.5 text-[13px] rounded-lg bg-[#14264A]/70 border border-[#397DFF]/25 text-[#F5F7FF] placeholder-[#A8B7D5]/60 focus:outline-none focus:border-[#16B9FF] focus:bg-[#14264A] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults([]);
                  setSearchOpen(false);
                }}
                className="absolute right-2 text-[#A8B7D5] hover:text-[#F5F7FF]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchOpen && searchQuery.trim() && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[#14264A] border border-[#397DFF]/30 shadow-[0_16px_40px_rgba(0,0,0,0.55)] overflow-hidden z-50">
              <div className="px-3.5 py-2 border-b border-[#397DFF]/15 text-[11px] font-medium text-[#A8B7D5] flex justify-between">
                <span>Search Results</span>
                <span className="tabular-nums">{searchResults.length} matches</span>
              </div>
              {searchResults.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[#A8B7D5]">
                  No matching customers, leads, projects, or quotations.
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto divide-y divide-[#397DFF]/10">
                  {searchResults.map((item) => (
                    <button
                      key={`${item.type}-${item.id}`}
                      type="button"
                      onClick={() => {
                        onNavigate(item.section);
                        setSearchOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#192F5B] transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#F5F7FF] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#A8B7D5] truncate">
                          {item.type.toUpperCase()} · {item.subtitle}
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-[#16B9FF] shrink-0">
                        {item.badge}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Open notifications"
            className="relative w-9 h-9 rounded-lg bg-[#14264A]/70 border border-[#397DFF]/25 hover:border-[#16B9FF]/50 flex items-center justify-center text-[#A8B7D5] hover:text-[#F5F7FF] transition-colors"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF5F76] text-[#F5F7FF] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {notifications.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-[#14264A] border border-[#397DFF]/30 shadow-[0_16px_40px_rgba(0,0,0,0.55)] overflow-hidden z-50">
              <div className="px-4 py-2.5 border-b border-[#397DFF]/15 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#F5F7FF]">Priority Alerts</span>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('activities');
                    setNotifOpen(false);
                  }}
                  className="text-[11px] text-[#16B9FF] hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[#397DFF]/10">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-[#A8B7D5]">
                    No urgent alerts at this time.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onNavigate(n.targetSection);
                        setNotifOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-[#192F5B] transition-colors flex items-start gap-2.5"
                    >
                      {n.urgency === 'Critical' ? (
                        <AlertTriangle className="w-4 h-4 text-[#FF5F76] shrink-0 mt-0.5" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#FFB84D] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-[#F5F7FF] truncate">{n.title}</div>
                        <div className="text-[11px] text-[#A8B7D5] mt-0.5 truncate">{n.subtitle}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl bg-[#14264A]/70 border border-[#397DFF]/25 hover:border-[#16B9FF]/50 transition-colors"
          >
            <img
              src="/src/assets/images/admin_director_avatar_1796272489489.jpg"
              alt="Vikram Biswas"
              referrerPolicy="no-referrer"
              className="w-7 h-7 rounded-lg object-cover border border-[#16B9FF]/30"
            />
            <div className="hidden md:block text-left leading-tight">
              <div className="text-xs font-semibold text-[#F5F7FF] whitespace-nowrap">Vikram Biswas</div>
              <div className="text-[10px] text-[#A8B7D5] whitespace-nowrap">Principal Director</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#A8B7D5] hidden md:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#14264A] border border-[#397DFF]/30 shadow-2xl py-2 z-50">
              <div className="px-3.5 py-2 border-b border-[#397DFF]/15">
                <div className="text-xs font-semibold text-[#F5F7FF]">Vikram Biswas</div>
                <div className="text-[11px] text-[#A8B7D5]">vikram@biswaz.ai · Admin</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('employees');
                  setProfileOpen(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#A8B7D5] hover:bg-[#192F5B] hover:text-[#F5F7FF] transition-colors"
              >
                Team &amp; Studio Roster
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('settings');
                  setProfileOpen(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-[#A8B7D5] hover:bg-[#192F5B] hover:text-[#F5F7FF] transition-colors flex items-center gap-2"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Workspace Settings</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
