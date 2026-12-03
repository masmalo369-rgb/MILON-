import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  ArrowUpRight,
  Users,
  Wallet,
  FolderKanban,
  Filter,
  RotateCcw,
  Plus,
  Clock,
  ChevronRight,
} from 'lucide-react';
import type {
  DashboardData,
  DashboardFilters,
  NavSection,
  Project,
  ServiceCategory,
} from '../types';
import { formatCurrency, formatDateShort, getStatusTone, type CurrencyMode } from '../utils/format';
import {
  BusinessGrowthPulseChart,
  PerformanceHealthGauge,
  RevenueTrajectoryChart,
} from './Charts';
import { AiIntelligencePanel } from './AiIntelligencePanel';

interface DashboardViewProps {
  data: DashboardData;
  loading: boolean;
  filters: DashboardFilters;
  onChangeFilters: (next: DashboardFilters) => void;
  onNavigate: (section: NavSection) => void;
  onSelectProject: (project: Project) => void;
  onOpenNewLead: () => void;
  onResolvePriorityAction: (actionId: string, sourceTable: string, sourceId: number) => void;
  currency: CurrencyMode;
}

const PRIORITY_TABS = [
  'All',
  'Payment Collection Reminders',
  'Delayed Projects',
  'Pending Customer Follow-ups',
  'Quotations Awaiting Approval',
  'Employee Task Deadlines',
] as const;

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  loading,
  filters,
  onChangeFilters,
  onNavigate,
  onSelectProject,
  onOpenNewLead,
  onResolvePriorityAction,
  currency,
}) => {
  const [priorityTab, setPriorityTab] = useState<(typeof PRIORITY_TABS)[number]>('All');

  const hasActiveFilters =
    filters.timeframe !== 'all' ||
    filters.projectStatus !== 'all' ||
    filters.teamScope !== 'all' ||
    filters.revenueCategory !== 'all';

  const resetFilters = () =>
    onChangeFilters({
      timeframe: 'all',
      projectStatus: 'all',
      teamScope: 'all',
      revenueCategory: 'all',
    });

  const filteredPriority =
    priorityTab === 'All'
      ? data.priorityActions
      : data.priorityActions.filter((a) => a.category === priorityTab);

  return (
    <div className="space-y-6">
      {/* 3. DASHBOARD HEADER & FILTERS */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#16B9FF] tracking-wide mb-1">
            BISWAZ Interior &amp; Home Plan · Design Smart. Build Better.
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#F5F7FF]">
            BISWAZ COMMAND CENTER
          </h1>
          <p className="text-sm text-[#A8B7D5] mt-1">
            Real-time insights into your interior design business.
          </p>
        </div>

        {/* Interactive Filters Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-[#A8B7D5] mr-1">
            <Filter className="w-3.5 h-3.5 text-[#16B9FF]" />
            <span className="hidden sm:inline">Filters:</span>
          </div>

          <select
            aria-label="Timeframe filter"
            value={filters.timeframe}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                timeframe: e.target.value as DashboardFilters['timeframe'],
              })
            }
            className="px-3 py-2 rounded-lg bg-[#14264A] border border-[#397DFF]/25 text-xs font-medium text-[#F5F7FF] focus:outline-none focus:border-[#16B9FF]"
          >
            <option value="all">Timeframe: All Time</option>
            <option value="30d">Last 30 Days</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year (2026)</option>
          </select>

          <select
            aria-label="Project Status filter"
            value={filters.projectStatus}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                projectStatus: e.target.value as DashboardFilters['projectStatus'],
              })
            }
            className="px-3 py-2 rounded-lg bg-[#14264A] border border-[#397DFF]/25 text-xs font-medium text-[#F5F7FF] focus:outline-none focus:border-[#16B9FF]"
          >
            <option value="all">Status: All Projects</option>
            <option value="In Design">In Design</option>
            <option value="Execution">Execution</option>
            <option value="Finishing">Finishing</option>
            <option value="Completed">Completed</option>
            <option value="Delayed">Delayed</option>
          </select>

          <select
            aria-label="Team Scope filter"
            value={filters.teamScope}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                teamScope: e.target.value as DashboardFilters['teamScope'],
              })
            }
            className="px-3 py-2 rounded-lg bg-[#14264A] border border-[#397DFF]/25 text-xs font-medium text-[#F5F7FF] focus:outline-none focus:border-[#16B9FF]"
          >
            <option value="all">Team: All Scopes</option>
            <option value="Design Studio A">Design Studio A</option>
            <option value="Turnkey Execution">Turnkey Execution</option>
            <option value="Modular & Civil">Modular &amp; Civil</option>
          </select>

          <select
            aria-label="Revenue Category filter"
            value={filters.revenueCategory}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                revenueCategory: e.target.value as DashboardFilters['revenueCategory'],
              })
            }
            className="px-3 py-2 rounded-lg bg-[#14264A] border border-[#397DFF]/25 text-xs font-medium text-[#F5F7FF] focus:outline-none focus:border-[#16B9FF]"
          >
            <option value="all">Service: All Categories</option>
            <option value="Interior Design">Interior Design</option>
            <option value="2D Floor Plans">2D Floor Plans</option>
            <option value="3D Elevation">3D Elevation</option>
            <option value="Modular Kitchen">Modular Kitchen</option>
            <option value="False Ceiling">False Ceiling</option>
            <option value="Paint Commission">Paint Commission</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-3 py-2 rounded-lg bg-[#192F5B] hover:bg-[#397DFF]/25 border border-[#397DFF]/30 text-xs font-medium text-[#16B9FF] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNewLead}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] hover:brightness-110 text-xs font-semibold text-[#F5F7FF] flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 shadow-[0_0_18px_rgba(57,125,255,0.35)]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Lead</span>
          </button>
        </div>
      </div>

      {/* 4. FOUR TOP ANALYTICS CARDS */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 ${loading ? 'opacity-70' : ''}`}>
        {/* CARD 1: BUSINESS GROWTH */}
        <button
          type="button"
          onClick={() => onNavigate('leads')}
          className="text-left rounded-2xl bg-[#14264A]/90 hover:bg-[#192F5B]/90 border border-[#397DFF]/25 hover:border-[#16B9FF]/50 p-5 transition-all group shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold tracking-wider text-[#A8B7D5]">
                BUSINESS GROWTH
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#397DFF]/15 border border-[#397DFF]/30 flex items-center justify-center text-[#16B9FF]">
                <Users className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div className="text-3xl font-display font-bold text-[#F5F7FF] tabular-nums">
                  {data.cards.businessGrowth.totalLeads}
                </div>
                <div className="text-xs text-[#A8B7D5] mt-0.5">Total Leads</div>
              </div>

              <div className="text-right">
                <div className="text-lg font-mono font-semibold text-[#26D99B] tabular-nums">
                  +{data.cards.businessGrowth.newLeads}
                </div>
                <div className="text-[11px] text-[#A8B7D5]">New Leads</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#397DFF]/15 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A8B7D5]">Lead Growth</span>
              <span
                className={`font-mono font-semibold tabular-nums flex items-center gap-1 ${
                  data.cards.businessGrowth.leadGrowthPct >= 0 ? 'text-[#26D99B]' : 'text-[#FF5F76]'
                }`}
              >
                {data.cards.businessGrowth.leadGrowthPct >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {data.cards.businessGrowth.leadGrowthPct >= 0 ? '+' : ''}
                {data.cards.businessGrowth.leadGrowthPct}%
              </span>
            </div>
            <p className="text-[11px] text-[#A8B7D5] line-clamp-2 leading-relaxed">
              <span className="text-[#16B9FF] font-medium">AI Insight: </span>
              {data.cards.businessGrowth.aiInsight}
            </p>
          </div>
        </button>

        {/* CARD 2: REVENUE MOMENTUM */}
        <button
          type="button"
          onClick={() => onNavigate('finance')}
          className="text-left rounded-2xl bg-[#14264A]/90 hover:bg-[#192F5B]/90 border border-[#397DFF]/25 hover:border-[#16B9FF]/50 p-5 transition-all group shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold tracking-wider text-[#A8B7D5]">
                REVENUE MOMENTUM
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#16B9FF]/15 border border-[#16B9FF]/30 flex items-center justify-center text-[#16B9FF]">
                <Wallet className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div className="text-3xl font-display font-bold text-[#F5F7FF] tabular-nums">
                  {formatCurrency(data.cards.revenueMomentum.totalRevenue, currency, true)}
                </div>
                <div className="text-xs text-[#A8B7D5] mt-0.5">Total Collected</div>
              </div>

              <div className="text-right">
                <div className="text-lg font-mono font-semibold text-[#16B9FF] tabular-nums">
                  {formatCurrency(data.cards.revenueMomentum.monthlyRevenue, currency, true)}
                </div>
                <div className="text-[11px] text-[#A8B7D5]">This Month</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#397DFF]/15 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A8B7D5]">Monthly Delta</span>
              <span
                className={`font-mono font-semibold tabular-nums flex items-center gap-1 ${
                  data.cards.revenueMomentum.revenueGrowthPct >= 0
                    ? 'text-[#26D99B]'
                    : 'text-[#FFB84D]'
                }`}
              >
                {data.cards.revenueMomentum.revenueGrowthPct >= 0 ? '+' : ''}
                {data.cards.revenueMomentum.revenueGrowthPct}%
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#925BFF] font-medium">AI Revenue Forecast</span>
              <span className="font-mono font-semibold text-[#F5F7FF] tabular-nums">
                {formatCurrency(data.cards.revenueMomentum.aiForecast, currency, true)}
              </span>
            </div>
          </div>
        </button>

        {/* CARD 3: CRITICAL ACTIONS */}
        <button
          type="button"
          onClick={() => onNavigate('activities')}
          className="text-left rounded-2xl bg-[#14264A]/90 hover:bg-[#192F5B]/90 border border-[#397DFF]/25 hover:border-[#FF5F76]/50 p-5 transition-all group shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold tracking-wider text-[#A8B7D5]">
                CRITICAL ACTIONS
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#FF5F76]/15 border border-[#FF5F76]/30 flex items-center justify-center text-[#FF5F76]">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <div className="text-2xl font-display font-bold text-[#FFB84D] tabular-nums">
                  {data.cards.criticalActions.pendingFollowUps}
                </div>
                <div className="text-[11px] text-[#A8B7D5]">Follow-ups</div>
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-[#FF5F76] tabular-nums">
                  {data.cards.criticalActions.overduePayments}
                </div>
                <div className="text-[11px] text-[#A8B7D5]">Overdue</div>
              </div>
              <div>
                <div className="text-2xl font-display font-bold text-[#FF5F76] tabular-nums">
                  {data.cards.criticalActions.delayedProjects}
                </div>
                <div className="text-[11px] text-[#A8B7D5]">Delayed</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#397DFF]/15 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A8B7D5]">Overdue Value</span>
              <span className="font-mono font-semibold text-[#FF5F76] tabular-nums">
                {formatCurrency(data.cards.criticalActions.overdueAmount, currency, true)}
              </span>
            </div>
            <p className="text-[11px] text-[#A8B7D5] line-clamp-2 leading-relaxed">
              <span className="text-[#FFB84D] font-medium">Priority Alert: </span>
              {data.cards.criticalActions.aiPriorityAlert}
            </p>
          </div>
        </button>

        {/* CARD 4: PROJECT PERFORMANCE */}
        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="text-left rounded-2xl bg-[#14264A]/90 hover:bg-[#192F5B]/90 border border-[#397DFF]/25 hover:border-[#26D99B]/50 p-5 transition-all group shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold tracking-wider text-[#A8B7D5]">
                PROJECT PERFORMANCE
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#26D99B]/15 border border-[#26D99B]/30 flex items-center justify-center text-[#26D99B]">
                <FolderKanban className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div className="text-3xl font-display font-bold text-[#F5F7FF] tabular-nums">
                  {data.cards.projectPerformance.activeProjects}
                </div>
                <div className="text-xs text-[#A8B7D5] mt-0.5">Active Projects</div>
              </div>

              <div className="text-right">
                <div className="text-lg font-mono font-semibold text-[#26D99B] tabular-nums">
                  {data.cards.projectPerformance.completedProjects}
                </div>
                <div className="text-[11px] text-[#A8B7D5]">Completed</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#397DFF]/15 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A8B7D5]">Completion Rate</span>
              <span className="font-mono font-semibold text-[#16B9FF] tabular-nums">
                {data.cards.projectPerformance.completionRatePct}%
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#A8B7D5]">Lead Conversion</span>
              <span className="font-mono font-semibold text-[#26D99B] tabular-nums">
                {data.cards.projectPerformance.conversionRatePct}%
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* 5. MAIN ANALYTICS SECTION (3 PANELS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* PANEL A: BUSINESS GROWTH PULSE */}
        <div className="lg:col-span-4 rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display font-semibold text-sm tracking-wide text-[#F5F7FF]">
                  BUSINESS GROWTH PULSE
                </h2>
                <p className="text-xs text-[#A8B7D5]">Weekly Lead Generation &amp; Conversion</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('leads')}
                className="text-xs text-[#16B9FF] hover:underline flex items-center gap-0.5 shrink-0"
              >
                <span>CRM</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4 pb-3 border-b border-[#397DFF]/15">
              <div>
                <div className="text-[11px] text-[#A8B7D5]">This Week</div>
                <div className="text-lg font-mono font-bold text-[#F5F7FF] tabular-nums">
                  {data.pulse.weeklyLeads}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#A8B7D5]">Converted</div>
                <div className="text-lg font-mono font-bold text-[#26D99B] tabular-nums">
                  {data.pulse.weeklyConversions}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#A8B7D5]">Growth</div>
                <div
                  className={`text-lg font-mono font-bold tabular-nums ${
                    data.pulse.growthPct >= 0 ? 'text-[#16B9FF]' : 'text-[#FF5F76]'
                  }`}
                >
                  {data.pulse.growthPct >= 0 ? '+' : ''}
                  {data.pulse.growthPct}%
                </div>
              </div>
            </div>
          </div>

          <BusinessGrowthPulseChart series={data.pulse.series} />
        </div>

        {/* PANEL B: REVENUE TRAJECTORY */}
        <div className="lg:col-span-5 rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display font-semibold text-sm tracking-wide text-[#F5F7FF]">
                  REVENUE TRAJECTORY
                </h2>
                <p className="text-xs text-[#A8B7D5]">Monthly Revenue, Expenses &amp; Net Profit</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('finance')}
                className="text-xs text-[#16B9FF] hover:underline flex items-center gap-0.5 shrink-0"
              >
                <span>Ledger</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4 pb-3 border-b border-[#397DFF]/15">
              <div>
                <div className="text-[11px] text-[#A8B7D5]">Monthly Rev</div>
                <div className="text-lg font-mono font-bold text-[#16B9FF] tabular-nums">
                  {formatCurrency(data.trajectory.monthlyRevenue, currency, true)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#A8B7D5]">Expenses</div>
                <div className="text-lg font-mono font-bold text-[#FF5F76] tabular-nums">
                  {formatCurrency(data.trajectory.monthlyExpenses, currency, true)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#A8B7D5]">Net Profit</div>
                <div className="text-lg font-mono font-bold text-[#26D99B] tabular-nums">
                  {formatCurrency(data.trajectory.netProfit, currency, true)}
                </div>
              </div>
            </div>
          </div>

          <RevenueTrajectoryChart series={data.trajectory.series} currency={currency} />
        </div>

        {/* PANEL C: PERFORMANCE ENGINE */}
        <div className="lg:col-span-3 rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="font-display font-semibold text-sm tracking-wide text-[#F5F7FF]">
                PERFORMANCE ENGINE
              </h2>
              <p className="text-xs text-[#A8B7D5]">Overall Business Health</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs text-[#16B9FF] hover:underline flex items-center gap-0.5 shrink-0"
            >
              <span>Reports</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <PerformanceHealthGauge
            score={data.performanceEngine.healthScore}
            onTimeRate={data.performanceEngine.onTimeRate}
            collectionRate={data.performanceEngine.collectionRate}
          />

          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-[#397DFF]/15 text-center">
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="hover:bg-[#192F5B] rounded-lg py-1.5 transition-colors"
            >
              <div className="text-base font-mono font-bold text-[#F5F7FF] tabular-nums">
                {data.performanceEngine.totalProjects}
              </div>
              <div className="text-[11px] text-[#A8B7D5]">Projects</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('customers')}
              className="hover:bg-[#192F5B] rounded-lg py-1.5 transition-colors"
            >
              <div className="text-base font-mono font-bold text-[#16B9FF] tabular-nums">
                {data.performanceEngine.activeCustomers}
              </div>
              <div className="text-[11px] text-[#A8B7D5]">Clients</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('finance')}
              className="hover:bg-[#192F5B] rounded-lg py-1.5 transition-colors"
            >
              <div className="text-base font-mono font-bold text-[#FFB84D] tabular-nums">
                {formatCurrency(data.performanceEngine.outstandingPayments, currency, true)}
              </div>
              <div className="text-[11px] text-[#A8B7D5]">Due</div>
            </button>
          </div>
        </div>
      </div>

      {/* 6. LOWER DASHBOARD SECTION (3 PANELS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* PANEL A: SERVICE PERFORMANCE */}
        <div className="lg:col-span-4 rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 shadow-[0_8px_24px_rgba(7,19,41,0.45)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display font-semibold text-sm tracking-wide text-[#F5F7FF]">
                SERVICE PERFORMANCE
              </h2>
              <p className="text-xs text-[#A8B7D5]">Revenue &amp; Volume by Line</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('design-studio')}
              className="text-xs text-[#16B9FF] hover:underline flex items-center gap-0.5 shrink-0"
            >
              <span>Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {data.servicePerformance.map((svc) => {
              const isSelected = filters.revenueCategory === svc.service;
              return (
                <button
                  key={svc.service}
                  type="button"
                  onClick={() =>
                    onChangeFilters({
                      ...filters,
                      revenueCategory: isSelected ? 'all' : (svc.service as ServiceCategory),
                    })
                  }
                  className={`w-full text-left rounded-xl p-2.5 transition-colors ${
                    isSelected
                      ? 'bg-[#397DFF]/20 border border-[#16B9FF]/50'
                      : 'hover:bg-[#192F5B]/80 border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <span className="font-medium text-[#F5F7FF] truncate">{svc.service}</span>
                    <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                      <span className="text-[#A8B7D5]">{svc.projectCount} proj</span>
                      <span className="text-[#16B9FF] font-semibold">
                        {formatCurrency(svc.revenue, currency, true)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-[#080F20] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#397DFF] via-[#16B9FF] to-[#925BFF]"
                      style={{ width: `${Math.max(4, Math.min(100, svc.sharePct * 2))}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#A8B7D5] mt-1 font-mono tabular-nums">
                    <span>{svc.sharePct}% of revenue</span>
                    <span className="text-[#26D99B]">{svc.avgMargin}% avg margin</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PANEL B: ACTIVE PROJECT FLOW */}
        <div className="lg:col-span-5 rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display font-semibold text-sm tracking-wide text-[#F5F7FF]">
                ACTIVE PROJECT FLOW
              </h2>
              <p className="text-xs text-[#A8B7D5]">Live execution pipeline &amp; progress</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs text-[#16B9FF] hover:underline flex items-center gap-0.5 shrink-0"
            >
              <span>All Projects</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto -mx-2 px-2 flex-1">
            {data.activeProjects.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#A8B7D5]">
                No active projects match the selected filters.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#397DFF]/15 text-[11px] text-[#A8B7D5]">
                    <th className="py-2 pr-3 font-medium">Project / Client</th>
                    <th className="py-2 px-2 font-medium">Designer</th>
                    <th className="py-2 px-2 font-medium">Stage</th>
                    <th className="py-2 px-2 font-medium text-right">Value</th>
                    <th className="py-2 pl-2 font-medium text-right">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#397DFF]/10 text-xs">
                  {data.activeProjects.slice(0, 6).map((proj) => {
                    const tone = getStatusTone(proj.status);
                    return (
                      <tr
                        key={proj.id}
                        onClick={() => onSelectProject(proj)}
                        className="hover:bg-[#192F5B]/75 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-[#F5F7FF] truncate max-w-[165px]">
                            {proj.name}
                          </div>
                          <div className="text-[11px] text-[#A8B7D5] truncate max-w-[165px]">
                            {proj.customer_name}
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-[#A8B7D5] whitespace-nowrap">
                          {proj.designer_name?.split(' ')[0]}
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="text-[#F5F7FF] whitespace-nowrap">{proj.stage}</div>
                          <div className={`text-[11px] font-medium ${tone.text}`}>{proj.status}</div>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-[#F5F7FF] tabular-nums whitespace-nowrap">
                          {formatCurrency(proj.project_value, currency, true)}
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-12 h-1.5 rounded-full bg-[#080F20] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  proj.status === 'Delayed' ? 'bg-[#FF5F76]' : 'bg-[#26D99B]'
                                }`}
                                style={{ width: `${proj.progress}%` }}
                              />
                            </div>
                            <span className="font-mono text-[#F5F7FF] tabular-nums w-8 text-right">
                              {proj.progress}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* PANEL C: PRIORITY ACTIONS */}
        <div className="lg:col-span-3 rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 shadow-[0_8px_24px_rgba(7,19,41,0.45)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display font-semibold text-sm tracking-wide text-[#F5F7FF]">
                PRIORITY ACTIONS
              </h2>
              <p className="text-xs text-[#A8B7D5]">Immediate operational queue</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('activities')}
              className="text-xs text-[#16B9FF] hover:underline flex items-center gap-0.5 shrink-0"
            >
              <span>Queue</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex gap-1 overflow-x-auto pb-2 mb-2 border-b border-[#397DFF]/15">
            {PRIORITY_TABS.map((tab) => {
              const shortLabel =
                tab === 'All'
                  ? 'All'
                  : tab === 'Payment Collection Reminders'
                    ? 'Payments'
                    : tab === 'Delayed Projects'
                      ? 'Delayed'
                      : tab === 'Pending Customer Follow-ups'
                        ? 'Follow-ups'
                        : tab === 'Quotations Awaiting Approval'
                          ? 'Quotes'
                          : 'Deadlines';
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPriorityTab(tab)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    priorityTab === tab
                      ? 'bg-[#397DFF]/25 text-[#16B9FF] border border-[#397DFF]/40'
                      : 'text-[#A8B7D5] hover:text-[#F5F7FF]'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-0.5 flex-1">
            {filteredPriority.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#26D99B] flex flex-col items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>All items in this queue are clear.</span>
              </div>
            ) : (
              filteredPriority.slice(0, 6).map((item) => {
                const tone = getStatusTone(item.urgency);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#192F5B]/65 border border-[#397DFF]/15 hover:border-[#16B9FF]/35 p-3 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigate(item.targetSection)}
                        className="text-left min-w-0 flex-1 group"
                      >
                        <div className="text-xs font-medium text-[#F5F7FF] group-hover:text-[#16B9FF] truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-[#A8B7D5] truncate mt-0.5">
                          {item.subtitle}
                        </div>
                      </button>
                      <span className={`text-[10px] font-semibold shrink-0 ${tone.text}`}>
                        {item.urgency}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#397DFF]/10 text-[11px]">
                      <span className="text-[#A8B7D5] flex items-center gap-1 font-mono tabular-nums">
                        <Clock className="w-3 h-3" />
                        {formatDateShort(item.dueDate)}
                        {item.amount ? ` · ${formatCurrency(item.amount, currency, true)}` : ''}
                      </span>

                      {item.sourceTable === 'transactions' ||
                      item.sourceTable === 'activities' ||
                      item.sourceTable === 'quotations' ? (
                        <button
                          type="button"
                          onClick={() =>
                            onResolvePriorityAction(item.id, item.sourceTable, item.sourceId)
                          }
                          className="text-[#26D99B] hover:underline font-medium"
                        >
                          {item.sourceTable === 'transactions'
                            ? 'Mark Paid'
                            : item.sourceTable === 'quotations'
                              ? 'Approve'
                              : 'Complete'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onNavigate(item.targetSection)}
                          className="text-[#16B9FF] hover:underline flex items-center gap-0.5"
                        >
                          <span>Inspect</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 7. AI BUSINESS INTELLIGENCE PANEL */}
      <AiIntelligencePanel observations={data.observations} onNavigate={onNavigate} />
    </div>
  );
};
