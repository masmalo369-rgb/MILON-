import { useCallback, useEffect, useState } from 'react';
import type {
  Activity,
  Customer,
  DashboardData,
  DashboardFilters,
  DocumentRecord,
  Employee,
  Lead,
  MarketingCampaign,
  NavSection,
  Project,
  Quotation,
  Transaction,
} from './types';
import type { CurrencyMode } from './utils/format';
import { TopNav } from './components/TopNav';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { CustomersView, LeadsView, ProjectDetailModal, ProjectsView } from './components/CrmModules';
import { ActivitiesView, FinanceView, QuotationsView } from './components/OperationsModules';
import {
  DesignStudioView,
  DocumentsView,
  EmployeesView,
  MarketingView,
  ReportsView,
  SettingsView,
} from './components/StudioAndAdminViews';
import { AiIntelligencePanel } from './components/AiIntelligencePanel';

const EMPTY_DASHBOARD: DashboardData = {
  cards: {
    businessGrowth: { totalLeads: 0, newLeads: 0, leadGrowthPct: 0, aiInsight: '' },
    revenueMomentum: { totalRevenue: 0, monthlyRevenue: 0, revenueGrowthPct: 0, aiForecast: 0 },
    criticalActions: {
      pendingFollowUps: 0,
      overduePayments: 0,
      overdueAmount: 0,
      delayedProjects: 0,
      aiPriorityAlert: '',
    },
    projectPerformance: {
      activeProjects: 0,
      completedProjects: 0,
      completionRatePct: 0,
      conversionRatePct: 0,
    },
  },
  pulse: { weeklyLeads: 0, weeklyConversions: 0, growthPct: 0, series: [] },
  trajectory: { monthlyRevenue: 0, monthlyExpenses: 0, netProfit: 0, series: [] },
  performanceEngine: {
    totalProjects: 0,
    activeCustomers: 0,
    outstandingPayments: 0,
    healthScore: 0,
    onTimeRate: 100,
    collectionRate: 100,
  },
  servicePerformance: [],
  activeProjects: [],
  priorityActions: [],
  observations: [],
  notifications: [],
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyMode>('INR');

  const [filters, setFilters] = useState<DashboardFilters>({
    timeframe: 'all',
    projectStatus: 'all',
    teamScope: 'all',
    revenueCategory: 'all',
  });

  const [dashboardData, setDashboardData] = useState<DashboardData>(EMPTY_DASHBOARD);
  const [dashboardLoading, setDashboardLoading] = useState(true);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [openNewLeadModal, setOpenNewLeadModal] = useState(false);

  const fetchDashboard = useCallback(async (f: DashboardFilters) => {
    setDashboardLoading(true);
    try {
      const params = new URLSearchParams({
        timeframe: f.timeframe,
        projectStatus: f.projectStatus,
        teamScope: f.teamScope,
        revenueCategory: f.revenueCategory,
      });
      const res = await fetch(`/api/dashboard?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as DashboardData;
        setDashboardData(data);
      }
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const fetchAllEntities = useCallback(async () => {
    const [lRes, cRes, pRes, qRes, tRes, aRes, eRes, mRes, dRes] = await Promise.all([
      fetch('/api/leads'),
      fetch('/api/customers'),
      fetch('/api/projects'),
      fetch('/api/quotations'),
      fetch('/api/transactions'),
      fetch('/api/activities'),
      fetch('/api/employees'),
      fetch('/api/marketing'),
      fetch('/api/documents'),
    ]);
    if (lRes.ok) setLeads(await lRes.json());
    if (cRes.ok) setCustomers(await cRes.json());
    if (pRes.ok) setProjects(await pRes.json());
    if (qRes.ok) setQuotations(await qRes.json());
    if (tRes.ok) setTransactions(await tRes.json());
    if (aRes.ok) setActivities(await aRes.json());
    if (eRes.ok) setEmployees(await eRes.json());
    if (mRes.ok) setCampaigns(await mRes.json());
    if (dRes.ok) setDocuments(await dRes.json());
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchDashboard(filters), fetchAllEntities()]);
  }, [fetchDashboard, fetchAllEntities, filters]);

  useEffect(() => {
    fetchDashboard(filters);
  }, [filters, fetchDashboard]);

  useEffect(() => {
    fetchAllEntities();
  }, [fetchAllEntities]);

  const handleResolvePriorityAction = async (
    _actionId: string,
    sourceTable: string,
    sourceId: number
  ) => {
    if (sourceTable === 'transactions') {
      await fetch(`/api/transactions/${sourceId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Paid' }),
      });
    } else if (sourceTable === 'quotations') {
      await fetch(`/api/quotations/${sourceId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Approved' }),
      });
    } else if (sourceTable === 'activities') {
      await fetch(`/api/activities/${sourceId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completed' }),
      });
    }
    await refreshAll();
  };

  return (
    <div className="min-h-screen bg-[#071329] text-[#F5F7FF] flex flex-col relative">
      {/* Subtle futuristic ambient corner lighting */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 12% 0%, rgba(57, 125, 255, 0.12), transparent 42%), radial-gradient(circle at 90% 10%, rgba(146, 91, 255, 0.1), transparent 38%)',
        }}
      />

      <TopNav
        activeSection={activeSection}
        onNavigate={(sec) => setActiveSection(sec)}
        notifications={dashboardData.notifications}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <div className="flex flex-1 relative z-10">
        <Sidebar
          activeSection={activeSection}
          onNavigate={(sec) => setActiveSection(sec)}
          expanded={sidebarExpanded}
          onToggleExpand={() => setSidebarExpanded((v) => !v)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-7 max-w-[1680px] mx-auto w-full">
          {activeSection === 'overview' && (
            <DashboardView
              data={dashboardData}
              loading={dashboardLoading}
              filters={filters}
              onChangeFilters={setFilters}
              onNavigate={setActiveSection}
              onSelectProject={(proj) => setSelectedProject(proj)}
              onOpenNewLead={() => {
                setActiveSection('leads');
                setOpenNewLeadModal(true);
              }}
              onResolvePriorityAction={handleResolvePriorityAction}
              currency={currency}
            />
          )}

          {activeSection === 'leads' && (
            <LeadsView
              leads={leads}
              employees={employees}
              currency={currency}
              onRefresh={refreshAll}
              openNewModal={openNewLeadModal}
              onCloseNewModal={() => setOpenNewLeadModal(false)}
            />
          )}

          {activeSection === 'customers' && (
            <CustomersView customers={customers} currency={currency} onRefresh={refreshAll} />
          )}

          {activeSection === 'projects' && (
            <ProjectsView
              projects={projects}
              customers={customers}
              employees={employees}
              currency={currency}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
              onRefresh={refreshAll}
            />
          )}

          {activeSection === 'design-studio' && (
            <DesignStudioView
              projects={projects}
              currency={currency}
              onSelectProject={(p) => setSelectedProject(p)}
            />
          )}

          {activeSection === 'quotations' && (
            <QuotationsView
              quotations={quotations}
              customers={customers}
              currency={currency}
              onRefresh={refreshAll}
            />
          )}

          {activeSection === 'finance' && (
            <FinanceView
              transactions={transactions}
              projects={projects}
              currency={currency}
              onRefresh={refreshAll}
            />
          )}

          {activeSection === 'activities' && (
            <ActivitiesView
              activities={activities}
              employees={employees}
              onRefresh={refreshAll}
            />
          )}

          {activeSection === 'employees' && <EmployeesView employees={employees} />}

          {activeSection === 'marketing' && (
            <MarketingView campaigns={campaigns} currency={currency} />
          )}

          {activeSection === 'reports' && (
            <ReportsView
              dashboardData={dashboardData}
              projects={projects}
              currency={currency}
            />
          )}

          {activeSection === 'documents' && <DocumentsView documents={documents} />}

          {activeSection === 'ai-assistant' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">
                  AI Business Analyst
                </h1>
                <p className="text-xs text-[#A8B7D5] mt-0.5">
                  Conversational intelligence connected directly to live BISWAZ SQLite records.
                </p>
              </div>
              <AiIntelligencePanel
                observations={dashboardData.observations}
                onNavigate={setActiveSection}
                fullPage
              />
            </div>
          )}

          {activeSection === 'settings' && (
            <SettingsView currency={currency} onChangeCurrency={setCurrency} />
          )}
        </main>
      </div>

      {/* Global Project Inspector Modal (when opened from Overview or Design Studio) */}
      {selectedProject && activeSection !== 'projects' && (
        <ProjectDetailModal
          project={selectedProject}
          currency={currency}
          onClose={() => setSelectedProject(null)}
          onSave={async (id, patch) => {
            await fetch(`/api/projects/${id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(patch),
            });
            await refreshAll();
            setSelectedProject(null);
          }}
        />
      )}
    </div>
  );
}
