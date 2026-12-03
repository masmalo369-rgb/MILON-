import db from './db.ts';
import type {
  DashboardData,
  DashboardFilters,
  MonthlyTrajectoryPoint,
  PriorityActionItem,
  Project,
  ServiceCategory,
  ServicePerformanceItem,
  WeeklyPulsePoint,
  BusinessObservation,
} from '../src/types.ts';

const ALL_SERVICES: ServiceCategory[] = [
  'Interior Design',
  '2D Floor Plans',
  '3D Elevation',
  'Modular Kitchen',
  'False Ceiling',
  'Paint Commission',
];

function getCutoffDate(timeframe: DashboardFilters['timeframe']): string | null {
  const now = new Date();
  if (timeframe === '30d') {
    const d = new Date(now);
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  }
  if (timeframe === 'quarter') {
    const d = new Date(now);
    d.setDate(d.getDate() - 90);
    return d.toISOString().slice(0, 10);
  }
  if (timeframe === 'year') {
    return `${now.getFullYear()}-01-01`;
  }
  return null;
}

function getMonthLabel(monthKey: string): string {
  const [yr, mo] = monthKey.split('-').map(Number);
  const date = new Date(yr, (mo || 1) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

export function computeDashboardData(filters: DashboardFilters): DashboardData {
  const cutoff = getCutoffDate(filters.timeframe);

  // 1. Load Leads with employee team_scope
  const allLeads = db
    .prepare(
      `SELECT l.*, e.name as assigned_name, e.team_scope as emp_team_scope
       FROM leads l
       LEFT JOIN employees e ON l.assigned_to = e.id
       ORDER BY l.created_at DESC`
    )
    .all() as Array<{
      id: number;
      name: string;
      email: string;
      phone: string;
      source: string;
      service_interest: ServiceCategory;
      estimated_value: number;
      status: string;
      assigned_to: number | null;
      assigned_name: string | null;
      emp_team_scope: string | null;
      next_follow_up: string;
      notes: string;
      created_at: string;
    }>;

  const filteredLeads = allLeads.filter((l) => {
    if (cutoff && l.created_at < cutoff) return false;
    if (filters.teamScope !== 'all' && l.emp_team_scope !== filters.teamScope) return false;
    if (filters.revenueCategory !== 'all' && l.service_interest !== filters.revenueCategory) return false;
    return true;
  });

  // 2. Load Projects
  const allProjects = db
    .prepare(
      `SELECT p.*, c.name as customer_name, e.name as designer_name
       FROM projects p
       JOIN customers c ON p.customer_id = c.id
       JOIN employees e ON p.designer_id = e.id
       ORDER BY p.is_delayed DESC, p.progress DESC, p.id DESC`
    )
    .all() as Project[];

  const filteredProjects = allProjects.filter((p) => {
    if (cutoff && p.created_at < cutoff) return false;
    if (filters.projectStatus !== 'all' && p.status !== filters.projectStatus) return false;
    if (filters.teamScope !== 'all' && p.team_scope !== filters.teamScope) return false;
    if (filters.revenueCategory !== 'all' && p.service_category !== filters.revenueCategory) return false;
    return true;
  });

  // 3. Load Customers
  const activeCustomersRow = db
    .prepare(`SELECT COUNT(*) as cnt FROM customers WHERE status IN ('Active', 'VIP', 'Onboarding')`)
    .get() as { cnt: number };

  // 4. Load Transactions joined with project metadata for filtering
  const allTransactions = db
    .prepare(
      `SELECT t.*, p.status as project_status, p.team_scope as project_team_scope,
              p.service_category as project_service, p.name as project_name, c.name as customer_name
       FROM transactions t
       LEFT JOIN projects p ON t.project_id = p.id
       LEFT JOIN customers c ON t.customer_id = c.id
       ORDER BY t.month_key ASC, t.created_at DESC`
    )
    .all() as Array<{
      id: number;
      type: 'revenue' | 'expense';
      category: string;
      project_id: number | null;
      project_status: string | null;
      project_team_scope: string | null;
      project_service: string | null;
      project_name: string | null;
      customer_id: number | null;
      customer_name: string | null;
      description: string;
      amount: number;
      status: 'Paid' | 'Pending' | 'Overdue';
      due_date: string;
      paid_date: string | null;
      month_key: string;
      created_at: string;
    }>;

  const filteredTransactions = allTransactions.filter((t) => {
    if (cutoff && t.created_at < cutoff) return false;
    if (filters.projectStatus !== 'all' && t.project_id && t.project_status !== filters.projectStatus) {
      return false;
    }
    if (filters.teamScope !== 'all' && t.project_id && t.project_team_scope !== filters.teamScope) {
      return false;
    }
    if (filters.revenueCategory !== 'all') {
      if (t.type === 'revenue' && t.category !== filters.revenueCategory) return false;
      if (t.type === 'expense' && t.project_id && t.project_service !== filters.revenueCategory) {
        return false;
      }
    }
    return true;
  });

  // 5. Load Quotations & Activities
  const quotations = db
    .prepare(
      `SELECT q.*, c.name as customer_name
       FROM quotations q
       JOIN customers c ON q.customer_id = c.id
       ORDER BY q.created_at DESC`
    )
    .all() as Array<{
      id: number;
      quote_number: string;
      customer_id: number;
      customer_name: string;
      project_name: string;
      service_category: ServiceCategory;
      amount: number;
      margin_pct: number;
      status: string;
      valid_until: string;
      created_at: string;
    }>;

  const pendingActivities = db
    .prepare(
      `SELECT a.*, e.name as assigned_name
       FROM activities a
       LEFT JOIN employees e ON a.assigned_to = e.id
       WHERE a.status = 'Pending'
       ORDER BY a.due_date ASC`
    )
    .all() as Array<{
      id: number;
      title: string;
      type: string;
      entity_type: string;
      entity_id: number | null;
      assigned_to: number | null;
      assigned_name: string | null;
      due_date: string;
      priority: string;
      status: string;
      notes: string;
      created_at: string;
    }>;

  // --- CARD 1: BUSINESS GROWTH ---
  const totalLeads = filteredLeads.length;
  const recentThreshold = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d.toISOString().slice(0, 10);
  })();
  const prevThreshold = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 28);
    return d.toISOString().slice(0, 10);
  })();

  const newLeads = filteredLeads.filter(
    (l) => l.status === 'New' || l.created_at >= recentThreshold
  ).length;
  const prevPeriodLeads = filteredLeads.filter(
    (l) => l.created_at >= prevThreshold && l.created_at < recentThreshold
  ).length;
  const leadGrowthPct =
    prevPeriodLeads > 0
      ? Number((((newLeads - prevPeriodLeads) / prevPeriodLeads) * 100).toFixed(1))
      : newLeads > 0
        ? 100
        : 0;

  const convertedLeadsCount = filteredLeads.filter((l) => l.status === 'Converted').length;
  const conversionRatePct =
    totalLeads > 0 ? Number(((convertedLeadsCount / totalLeads) * 100).toFixed(1)) : 0;

  // --- CARD 2: REVENUE MOMENTUM ---
  const paidRevenues = filteredTransactions.filter((t) => t.type === 'revenue' && t.status === 'Paid');
  const totalRevenue = paidRevenues.reduce((acc, t) => acc + t.amount, 0);

  const monthKeys = Array.from(new Set(allTransactions.map((t) => t.month_key))).sort();
  const latestMonthKey = monthKeys[monthKeys.length - 1] || new Date().toISOString().slice(0, 7);
  const prevMonthKey = monthKeys[monthKeys.length - 2] || latestMonthKey;

  const monthlyRevenue = filteredTransactions
    .filter((t) => t.type === 'revenue' && t.status === 'Paid' && t.month_key === latestMonthKey)
    .reduce((acc, t) => acc + t.amount, 0);

  const prevMonthRevenue = filteredTransactions
    .filter((t) => t.type === 'revenue' && t.status === 'Paid' && t.month_key === prevMonthKey)
    .reduce((acc, t) => acc + t.amount, 0);

  const revenueGrowthPct =
    prevMonthRevenue > 0
      ? Number((((monthlyRevenue - prevMonthRevenue) / prevMonthRevenue) * 100).toFixed(1))
      : 0;

  const pendingReceivables = filteredTransactions
    .filter((t) => t.type === 'revenue' && t.status !== 'Paid')
    .reduce((acc, t) => acc + t.amount, 0);

  const approvedPipeline = quotations
    .filter((q) => q.status === 'Awaiting Approval' || q.status === 'Approved')
    .reduce((acc, q) => acc + q.amount * (q.status === 'Approved' ? 0.5 : 0.35), 0);

  const aiForecast = Math.round(monthlyRevenue + pendingReceivables * 0.65 + approvedPipeline * 0.4);

  // --- CARD 3: CRITICAL ACTIONS ---
  const pendingFollowUpsList = filteredLeads.filter(
    (l) => l.status !== 'Converted' && l.status !== 'Lost'
  );
  const overdueTx = filteredTransactions.filter((t) => t.type === 'revenue' && t.status === 'Overdue');
  const overdueAmount = overdueTx.reduce((acc, t) => acc + t.amount, 0);
  const delayedProjectsList = filteredProjects.filter((p) => p.is_delayed === 1 || p.status === 'Delayed');

  // --- CARD 4: PROJECT PERFORMANCE ---
  const completedProjects = filteredProjects.filter((p) => p.status === 'Completed').length;
  const activeProjectsCount = filteredProjects.filter((p) => p.status !== 'Completed').length;
  const completionRatePct =
    filteredProjects.length > 0
      ? Number(((completedProjects / filteredProjects.length) * 100).toFixed(1))
      : 0;

  // --- PANEL A: BUSINESS GROWTH PULSE (Last 8 Weeks from leads.created_at) ---
  const pulseSeries: WeeklyPulsePoint[] = [];
  const baseDate = new Date();
  for (let w = 7; w >= 0; w--) {
    const end = new Date(baseDate);
    end.setDate(end.getDate() - w * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    const startStr = start.toISOString().slice(0, 10);
    const endStr = end.toISOString().slice(0, 10);

    const bucket = filteredLeads.filter((l) => l.created_at >= startStr && l.created_at <= endStr);
    const conv = bucket.filter((l) => l.status === 'Converted').length;
    pulseSeries.push({
      week: `W${8 - w} (${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`,
      leads: bucket.length,
      converted: conv,
      conversionRate: bucket.length > 0 ? Math.round((conv / bucket.length) * 100) : 0,
    });
  }

  const lastWeek = pulseSeries[pulseSeries.length - 1] || { leads: 0, converted: 0 };

  // --- PANEL B: REVENUE TRAJECTORY (Monthly Revenue, Expenses, Net Profit) ---
  const trajectorySeries: MonthlyTrajectoryPoint[] = monthKeys.map((mk) => {
    const rev = filteredTransactions
      .filter((t) => t.month_key === mk && t.type === 'revenue' && t.status === 'Paid')
      .reduce((acc, t) => acc + t.amount, 0);
    const exp = filteredTransactions
      .filter((t) => t.month_key === mk && t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      month: getMonthLabel(mk),
      monthKey: mk,
      revenue: rev,
      expenses: exp,
      netProfit: rev - exp,
    };
  });

  const latestTraj = trajectorySeries[trajectorySeries.length - 1] || {
    revenue: 0,
    expenses: 0,
    netProfit: 0,
  };

  // --- PANEL C: PERFORMANCE ENGINE ---
  const outstandingPayments = filteredTransactions
    .filter((t) => t.type === 'revenue' && (t.status === 'Overdue' || t.status === 'Pending'))
    .reduce((acc, t) => acc + t.amount, 0);

  const totalBilled = filteredTransactions
    .filter((t) => t.type === 'revenue')
    .reduce((acc, t) => acc + t.amount, 0);

  const collectionRate = totalBilled > 0 ? Math.round((totalRevenue / totalBilled) * 100) : 100;
  const onTimeRate =
    filteredProjects.length > 0
      ? Math.round(
          ((filteredProjects.length - delayedProjectsList.length) / filteredProjects.length) * 100
        )
      : 100;

  const healthScore = Math.min(
    100,
    Math.max(
      0,
      Math.round(onTimeRate * 0.4 + collectionRate * 0.4 + Math.min(100, conversionRatePct * 2) * 0.2)
    )
  );

  // --- LOWER PANEL A: SERVICE PERFORMANCE ---
  const servicePerformance: ServicePerformanceItem[] = ALL_SERVICES.map((svc) => {
    const svcProjects = filteredProjects.filter((p) => p.service_category === svc);
    const svcTxRev = filteredTransactions
      .filter((t) => t.type === 'revenue' && t.status === 'Paid' && t.category === svc)
      .reduce((acc, t) => acc + t.amount, 0);
    const projectValSum = svcProjects.reduce((acc, p) => acc + p.project_value, 0);
    const projectCostSum = svcProjects.reduce((acc, p) => acc + p.cost_incurred, 0);
    const revenue = svcTxRev > 0 ? svcTxRev : 0;
    const avgMargin =
      projectValSum > 0 ? Math.round(((projectValSum - projectCostSum) / projectValSum) * 100) : 0;

    return {
      service: svc,
      revenue,
      projectCount: svcProjects.length,
      avgMargin,
      sharePct: totalRevenue > 0 ? Number(((revenue / totalRevenue) * 100).toFixed(1)) : 0,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  // --- LOWER PANEL C: PRIORITY ACTIONS ---
  const priorityActions: PriorityActionItem[] = [];

  for (const tx of overdueTx) {
    priorityActions.push({
      id: `tx-${tx.id}`,
      category: 'Payment Collection Reminders',
      title: `${tx.customer_name || 'Client'}: ${tx.description}`,
      subtitle: `Due ${tx.due_date} · Overdue milestone`,
      dueDate: tx.due_date,
      urgency: 'Critical',
      amount: tx.amount,
      targetSection: 'finance',
      sourceId: tx.id,
      sourceTable: 'transactions',
    });
  }

  for (const proj of delayedProjectsList) {
    priorityActions.push({
      id: `proj-${proj.id}`,
      category: 'Delayed Projects',
      title: proj.name,
      subtitle: proj.delay_reason || `Target date ${proj.target_date} exceeded`,
      dueDate: proj.target_date,
      urgency: 'Critical',
      amount: proj.project_value,
      targetSection: 'projects',
      sourceId: proj.id,
      sourceTable: 'projects',
    });
  }

  for (const q of quotations.filter((item) => item.status === 'Awaiting Approval')) {
    priorityActions.push({
      id: `quote-${q.id}`,
      category: 'Quotations Awaiting Approval',
      title: `${q.quote_number} · ${q.project_name}`,
      subtitle: `${q.customer_name} · Valid until ${q.valid_until}`,
      dueDate: q.valid_until,
      urgency: 'High',
      amount: q.amount,
      targetSection: 'quotations',
      sourceId: q.id,
      sourceTable: 'quotations',
    });
  }

  for (const act of pendingActivities) {
    priorityActions.push({
      id: `act-${act.id}`,
      category:
        act.type === 'Follow-up'
          ? 'Pending Customer Follow-ups'
          : act.type === 'Payment Reminder'
            ? 'Payment Collection Reminders'
            : 'Employee Task Deadlines',
      title: act.title,
      subtitle: `${act.assigned_name || 'Unassigned'} · ${act.type}`,
      dueDate: act.due_date,
      urgency: act.priority === 'High' ? 'High' : 'Medium',
      targetSection: 'activities',
      sourceId: act.id,
      sourceTable: 'activities',
    });
  }

  // --- AI BUSINESS OBSERVATIONS (100% Derived from Live SQLite Records) ---
  const mostProfitable = [...filteredProjects].sort(
    (a, b) => b.project_value - b.cost_incurred - (a.project_value - a.cost_incurred)
  )[0];
  const topService = servicePerformance[0];
  const urgentLead = pendingFollowUpsList[0];

  const observations: BusinessObservation[] = [
    {
      id: 'obs-profit',
      question: 'Which projects are most profitable?',
      answer: mostProfitable
        ? `${mostProfitable.name} leads with a net margin of ₹${((mostProfitable.project_value - mostProfitable.cost_incurred) / 100000).toFixed(2)}L (${Math.round(((mostProfitable.project_value - mostProfitable.cost_incurred) / mostProfitable.project_value) * 100)}% margin).`
        : 'No matching projects in current filter.',
      metric: mostProfitable
        ? `${Math.round(((mostProfitable.project_value - mostProfitable.cost_incurred) / mostProfitable.project_value) * 100)}% Margin`
        : 'N/A',
      tone: 'success',
      targetSection: 'projects',
    },
    {
      id: 'obs-followup',
      question: 'Which customers need immediate follow-up?',
      answer: urgentLead
        ? `${urgentLead.name} (${urgentLead.service_interest}, est. ₹${(urgentLead.estimated_value / 100000).toFixed(1)}L) has follow-up scheduled for ${urgentLead.next_follow_up}.`
        : 'All active leads are followed up.',
      metric: `${pendingFollowUpsList.length} Pending`,
      tone: 'warning',
      targetSection: 'leads',
    },
    {
      id: 'obs-service',
      question: 'Which service generates the highest revenue?',
      answer: topService
        ? `${topService.service} contributes ${topService.sharePct}% of collected revenue across ${topService.projectCount} projects.`
        : 'No revenue records in current filter.',
      metric: topService ? `₹${(topService.revenue / 100000).toFixed(2)}L` : '₹0',
      tone: 'info',
      targetSection: 'reports',
    },
    {
      id: 'obs-overdue',
      question: 'Which payments are overdue?',
      answer:
        overdueTx.length > 0
          ? `${overdueTx.length} client milestone invoices totaling ₹${(overdueAmount / 100000).toFixed(2)}L are overdue (${overdueTx.map((t) => t.customer_name).join(', ')}).`
          : 'Zero overdue invoices.',
      metric: `${overdueTx.length} Overdue`,
      tone: overdueTx.length > 0 ? 'danger' : 'success',
      targetSection: 'finance',
    },
    {
      id: 'obs-delay',
      question: 'Which projects are at risk of delay?',
      answer:
        delayedProjectsList.length > 0
          ? `${delayedProjectsList.map((p) => p.name).join(' & ')} flagged delayed — ${delayedProjectsList[0].delay_reason || 'review schedule'}.`
          : 'All active projects are on schedule.',
      metric: `${delayedProjectsList.length} At Risk`,
      tone: delayedProjectsList.length > 0 ? 'danger' : 'success',
      targetSection: 'projects',
    },
  ];

  // Top card dynamic insights
  const topSourceRow = Object.entries(
    filteredLeads.reduce<Record<string, number>>((acc, l) => {
      acc[l.source] = (acc[l.source] || 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1])[0];

  const aiLeadInsight = topSourceRow
    ? `${topSourceRow[0]} drives ${Math.round((topSourceRow[1] / Math.max(1, totalLeads)) * 100)}% of inbound volume (${conversionRatePct}% conversion).`
    : 'Add leads to generate channel insights.';

  const aiPriorityAlert =
    overdueTx.length > 0 || delayedProjectsList.length > 0
      ? `${overdueTx.length} overdue invoice${overdueTx.length === 1 ? '' : 's'} & ${delayedProjectsList.length} delayed site${delayedProjectsList.length === 1 ? '' : 's'} need action.`
      : 'All client milestones and schedules nominal.';

  return {
    cards: {
      businessGrowth: {
        totalLeads,
        newLeads,
        leadGrowthPct,
        aiInsight: aiLeadInsight,
      },
      revenueMomentum: {
        totalRevenue,
        monthlyRevenue,
        revenueGrowthPct,
        aiForecast,
      },
      criticalActions: {
        pendingFollowUps: pendingFollowUpsList.length,
        overduePayments: overdueTx.length,
        overdueAmount,
        delayedProjects: delayedProjectsList.length,
        aiPriorityAlert,
      },
      projectPerformance: {
        activeProjects: activeProjectsCount,
        completedProjects,
        completionRatePct,
        conversionRatePct,
      },
    },
    pulse: {
      weeklyLeads: lastWeek.leads,
      weeklyConversions: lastWeek.converted,
      growthPct: leadGrowthPct,
      series: pulseSeries,
    },
    trajectory: {
      monthlyRevenue: latestTraj.revenue,
      monthlyExpenses: latestTraj.expenses,
      netProfit: latestTraj.netProfit,
      series: trajectorySeries,
    },
    performanceEngine: {
      totalProjects: filteredProjects.length,
      activeCustomers: activeCustomersRow.cnt,
      outstandingPayments,
      healthScore,
      onTimeRate,
      collectionRate,
    },
    servicePerformance,
    activeProjects: filteredProjects.filter((p) => p.status !== 'Completed'),
    priorityActions: priorityActions.slice(0, 12),
    observations,
    notifications: priorityActions.filter((p) => p.urgency === 'Critical' || p.urgency === 'High').slice(0, 8),
  };
}

export function buildDatabaseSnapshotForAI(): string {
  const dashboard = computeDashboardData({
    timeframe: 'all',
    projectStatus: 'all',
    teamScope: 'all',
    revenueCategory: 'all',
  });

  const projects = db
    .prepare(
      `SELECT p.name, c.name as customer, e.name as designer, p.service_category, p.stage, p.status,
              p.project_value, p.cost_incurred, p.progress, p.target_date, p.delay_reason
       FROM projects p
       JOIN customers c ON p.customer_id = c.id
       JOIN employees e ON p.designer_id = e.id`
    )
    .all();

  const overdueInvoices = db
    .prepare(
      `SELECT t.description, t.amount, t.due_date, t.status, c.name as customer
       FROM transactions t
       LEFT JOIN customers c ON t.customer_id = c.id
       WHERE t.type = 'revenue' AND t.status != 'Paid'`
    )
    .all();

  const openLeads = db
    .prepare(
      `SELECT l.name, l.service_interest, l.estimated_value, l.status, l.source, l.next_follow_up
       FROM leads l
       WHERE l.status NOT IN ('Converted', 'Lost')`
    )
    .all();

  const pendingQuotes = db
    .prepare(
      `SELECT q.quote_number, q.project_name, q.service_category, q.amount, q.margin_pct, q.status, q.valid_until, c.name as customer
       FROM quotations q
       JOIN customers c ON q.customer_id = c.id`
    )
    .all();

  return JSON.stringify(
    {
      brand: 'BISWAZ Interior & Home Plan',
      currentDate: new Date().toISOString().slice(0, 10),
      summaryMetrics: dashboard.cards,
      monthlyTrajectory: dashboard.trajectory.series,
      servicePerformance: dashboard.servicePerformance,
      projects,
      unpaidAndOverdueInvoices: overdueInvoices,
      openLeads,
      quotations: pendingQuotes,
    },
    null,
    2
  );
}
