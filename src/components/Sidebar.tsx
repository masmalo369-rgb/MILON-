import React from 'react';
import {
  LayoutDashboard,
  Target,
  Users,
  FolderKanban,
  Compass,
  FileSpreadsheet,
  Wallet,
  UserCheck,
  Megaphone,
  BarChart3,
  Files,
  Sparkles,
  Settings,
  ChevronRight,
  ChevronLeft,
  X,
} from 'lucide-react';
import type { NavSection } from '../types';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  expanded: boolean;
  onToggleExpand: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SIDEBAR_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'leads', label: 'CRM', icon: Target },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'design-studio', label: 'Design Studio', icon: Compass },
  { id: 'quotations', label: 'Quotations', icon: FileSpreadsheet },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'employees', label: 'Employees', icon: UserCheck },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'documents', label: 'Documents', icon: Files },
  { id: 'ai-assistant', label: 'AI Assistant', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  expanded,
  onToggleExpand,
  mobileOpen,
  onCloseMobile,
}) => {
  const renderNavList = (isExpanded: boolean) => (
    <div className="flex flex-col h-full justify-between py-4 px-2.5">
      <div className="space-y-1.5 overflow-y-auto overflow-x-hidden pr-0.5">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile();
              }}
              title={isExpanded ? undefined : item.label}
              className={`group relative w-full flex items-center ${
                isExpanded ? 'justify-start px-3 gap-3' : 'justify-center px-0'
              } h-10 rounded-full transition-all duration-150 ${
                active
                  ? 'bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-[#F5F7FF] shadow-[0_0_18px_rgba(57,125,255,0.45)]'
                  : 'bg-[#14264A]/45 text-[#A8B7D5] hover:bg-[#192F5B] hover:text-[#F5F7FF] border border-transparent hover:border-[#397DFF]/30'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {isExpanded ? (
                <span className="text-[13px] font-medium whitespace-nowrap truncate">
                  {item.label}
                </span>
              ) : (
                <span className="pointer-events-none absolute left-14 px-2.5 py-1 rounded-lg bg-[#14264A] border border-[#397DFF]/35 text-[11px] font-medium text-[#F5F7FF] whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-xl z-50">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-t border-[#397DFF]/15 hidden lg:block">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-label={isExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          className={`w-full h-9 rounded-full bg-[#14264A]/60 border border-[#397DFF]/25 hover:border-[#16B9FF]/50 text-[#A8B7D5] hover:text-[#F5F7FF] flex items-center ${
            isExpanded ? 'justify-between px-3.5' : 'justify-center'
          } transition-colors`}
        >
          {isExpanded && <span className="text-xs font-medium whitespace-nowrap">Collapse Menu</span>}
          {isExpanded ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 bg-[#080F20] border-r border-[#397DFF]/15 transition-all duration-200 sticky top-16 h-[calc(100vh-4rem)] z-30 ${
          expanded ? 'w-56' : 'w-[68px]'
        }`}
      >
        {renderNavList(expanded)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-[#080F20] border-r border-[#397DFF]/25 h-full flex flex-col z-10">
            <div className="h-16 px-4 border-b border-[#397DFF]/15 flex items-center justify-between">
              <span className="font-display font-bold text-base text-[#F5F7FF]">
                BISWAZ <span className="text-[#16B9FF]">AI</span>
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-[#A8B7D5] hover:text-[#F5F7FF] hover:bg-[#14264A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNavList(true)}</div>
          </aside>
        </div>
      )}
    </>
  );
};
