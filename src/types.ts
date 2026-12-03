export type NavSection =
  | 'overview'
  | 'leads'
  | 'customers'
  | 'projects'
  | 'design-studio'
  | 'quotations'
  | 'finance'
  | 'employees'
  | 'marketing'
  | 'reports'
  | 'documents'
  | 'ai-assistant'
  | 'activities'
  | 'settings';

export type ServiceCategory =
  | 'Interior Design'
  | '2D Floor Plans'
  | '3D Elevation'
  | 'Modular Kitchen'
  | 'False Ceiling'
  | 'Paint Commission';

export type ProjectStatus =
  | 'In Design'
  | 'Execution'
  | 'Finishing'
  | 'Completed'
  | 'Delayed';

export type TeamScope =
  | 'Design Studio A'
  | 'Turnkey Execution'
  | 'Modular & Civil';

export interface DashboardFilters {
  timeframe: 'all' | '30d' | 'quarter' | 'year';
  projectStatus: 'all' | ProjectStatus;
  teamScope: 'all' | TeamScope;
  revenueCategory: 'all' | ServiceCategory;
}

export interface Employee {
  id: number;
  name: string;
  role: string;
  team_scope: TeamScope;
  email: string;
  phone: string;
  active_capacity: number;
  rating: number;
  avatar_initials: string;
  active_projects?: number;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  property_type: string;
  total_spent: number;
  status: 'Active' | 'VIP' | 'Onboarding' | 'Completed';
  created_at: string;
  project_count?: number;
}

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  source: string;
  service_interest: ServiceCategory;
  estimated_value: number;
  status: 'New' | 'Contacted' | 'Site Visit' | 'Proposal Sent' | 'Converted' | 'Lost';
  assigned_to: number | null;
  assigned_name?: string;
  next_follow_up: string;
  notes: string;
  created_at: string;
}

export interface Project {
  id: number;
  name: string;
  customer_id: number;
  customer_name?: string;
  designer_id: number;
  designer_name?: string;
  service_category: ServiceCategory;
  team_scope: TeamScope;
  stage: string;
  status: ProjectStatus;
  project_value: number;
  cost_incurred: number;
  progress: number;
  start_date: string;
  target_date: string;
  is_delayed: number;
  delay_reason: string | null;
  thumbnail_url: string | null;
  created_at: string;
}

export interface Quotation {
  id: number;
  quote_number: string;
  customer_id: number;
  customer_name?: string;
  project_name: string;
  service_category: ServiceCategory;
  amount: number;
  margin_pct: number;
  status: 'Draft' | 'Awaiting Approval' | 'Approved' | 'Revised' | 'Rejected';
  valid_until: string;
  created_at: string;
}

export interface Transaction {
  id: number;
  type: 'revenue' | 'expense';
  category: ServiceCategory | 'Studio Ops' | 'Vendor & Material' | 'Site Labor';
  project_id: number | null;
  project_name?: string;
  customer_id: number | null;
  customer_name?: string;
  description: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
  due_date: string;
  paid_date: string | null;
  month_key: string;
  created_at: string;
}

export interface Activity {
  id: number;
  title: string;
  type: 'Follow-up' | 'Task Deadline' | 'Site Inspection' | 'Payment Reminder' | 'Design Review';
  entity_type: string;
  entity_id: number | null;
  assigned_to: number | null;
  assigned_name?: string;
  due_date: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed';
  notes: string;
  created_at: string;
}

export interface MarketingCampaign {
  id: number;
  name: string;
  channel: string;
  budget: number;
  leads_generated: number;
  conversions: number;
  status: 'Active' | 'Paused' | 'Completed';
  roi_pct: number;
  start_date: string;
}

export interface DocumentRecord {
  id: number;
  title: string;
  doc_type: '2D CAD Plan' | '3D Render Pack' | 'BOQ & Estimate' | 'Material Spec' | 'Contract';
  project_id: number | null;
  project_name?: string;
  uploaded_by: string;
  file_size: string;
  updated_at: string;
  status: 'Approved' | 'In Review' | 'Final';
}

export interface WeeklyPulsePoint {
  week: string;
  leads: number;
  converted: number;
  conversionRate: number;
}

export interface MonthlyTrajectoryPoint {
  month: string;
  monthKey: string;
  revenue: number;
  expenses: number;
  netProfit: number;
}

export interface ServicePerformanceItem {
  service: ServiceCategory;
  revenue: number;
  projectCount: number;
  avgMargin: number;
  sharePct: number;
}

export interface PriorityActionItem {
  id: string;
  category:
    | 'Pending Customer Follow-ups'
    | 'Delayed Projects'
    | 'Payment Collection Reminders'
    | 'Quotations Awaiting Approval'
    | 'Employee Task Deadlines';
  title: string;
  subtitle: string;
  dueDate: string;
  urgency: 'Critical' | 'High' | 'Medium';
  amount?: number;
  targetSection: NavSection;
  sourceId: number;
  sourceTable: 'leads' | 'projects' | 'transactions' | 'quotations' | 'activities';
}

export interface BusinessObservation {
  id: string;
  question: string;
  answer: string;
  metric: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
  targetSection: NavSection;
}

export interface DashboardData {
  cards: {
    businessGrowth: {
      totalLeads: number;
      newLeads: number;
      leadGrowthPct: number;
      aiInsight: string;
    };
    revenueMomentum: {
      totalRevenue: number;
      monthlyRevenue: number;
      revenueGrowthPct: number;
      aiForecast: number;
    };
    criticalActions: {
      pendingFollowUps: number;
      overduePayments: number;
      overdueAmount: number;
      delayedProjects: number;
      aiPriorityAlert: string;
    };
    projectPerformance: {
      activeProjects: number;
      completedProjects: number;
      completionRatePct: number;
      conversionRatePct: number;
    };
  };
  pulse: {
    weeklyLeads: number;
    weeklyConversions: number;
    growthPct: number;
    series: WeeklyPulsePoint[];
  };
  trajectory: {
    monthlyRevenue: number;
    monthlyExpenses: number;
    netProfit: number;
    series: MonthlyTrajectoryPoint[];
  };
  performanceEngine: {
    totalProjects: number;
    activeCustomers: number;
    outstandingPayments: number;
    healthScore: number;
    onTimeRate: number;
    collectionRate: number;
  };
  servicePerformance: ServicePerformanceItem[];
  activeProjects: Project[];
  priorityActions: PriorityActionItem[];
  observations: BusinessObservation[];
  notifications: PriorityActionItem[];
}

export interface SearchResultItem {
  id: number;
  type: 'lead' | 'customer' | 'project' | 'quotation';
  title: string;
  subtitle: string;
  badge: string;
  section: NavSection;
}
