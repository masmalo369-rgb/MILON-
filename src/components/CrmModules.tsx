import React, { useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  X,
  Phone,
  Mail,
  MapPin,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';
import type { Customer, Employee, Lead, Project, ProjectStatus, ServiceCategory, TeamScope } from '../types';
import { formatCurrency, formatDateShort, getStatusTone, type CurrencyMode } from '../utils/format';

const SERVICES: ServiceCategory[] = [
  'Interior Design',
  '2D Floor Plans',
  '3D Elevation',
  'Modular Kitchen',
  'False Ceiling',
  'Paint Commission',
];

const LEAD_STATUSES: Lead['status'][] = [
  'New',
  'Contacted',
  'Site Visit',
  'Proposal Sent',
  'Converted',
  'Lost',
];

interface LeadsViewProps {
  leads: Lead[];
  employees: Employee[];
  currency: CurrencyMode;
  onRefresh: () => Promise<void>;
  openNewModal?: boolean;
  onCloseNewModal?: () => void;
}

export const LeadsView: React.FC<LeadsViewProps> = ({
  leads,
  employees,
  currency,
  onRefresh,
  openNewModal = false,
  onCloseNewModal,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | Lead['status']>('All');
  const [showAdd, setShowAdd] = useState(openNewModal);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    source: 'Instagram Ads',
    service_interest: 'Interior Design' as ServiceCategory,
    estimated_value: '1250000',
    assigned_to: String(employees[0]?.id || 1),
    next_follow_up: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const modalVisible = showAdd || openNewModal;
  const closeModal = () => {
    setShowAdd(false);
    onCloseNewModal?.();
  };

  const filtered = leads.filter((l) => {
    if (statusFilter !== 'All' && l.status !== statusFilter) return false;
    if (
      search &&
      !`${l.name} ${l.email} ${l.service_interest} ${l.source}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          estimated_value: Number(form.estimated_value) || 0,
          assigned_to: Number(form.assigned_to) || 1,
        }),
      });
      await onRefresh();
      setForm({
        name: '',
        email: '',
        phone: '',
        source: 'Instagram Ads',
        service_interest: 'Interior Design',
        estimated_value: '1250000',
        assigned_to: String(employees[0]?.id || 1),
        next_follow_up: new Date().toISOString().slice(0, 10),
        notes: '',
      });
      closeModal();
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (leadId: number, status: Lead['status']) => {
    await fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await onRefresh();
  };

  const handleDeleteLead = async (leadId: number) => {
    await fetch(`/api/leads/${leadId}`, { method: 'DELETE' });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">CRM Lead Pipeline</h1>
          <p className="text-xs text-[#A8B7D5] mt-0.5">
            Track inbound inquiries, site visits, proposals, and client conversions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-xs font-semibold text-[#F5F7FF] flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Lead</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(['All', ...LEAD_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-[#397DFF] text-[#F5F7FF]'
                  : 'bg-[#14264A] text-[#A8B7D5] hover:text-[#F5F7FF] border border-[#397DFF]/20'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-[#A8B7D5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter leads..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#14264A] border border-[#397DFF]/25 text-xs text-[#F5F7FF] placeholder-[#A8B7D5]/60 focus:outline-none focus:border-[#16B9FF]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#397DFF]/20 bg-[#080F20]/50 text-[11px] text-[#A8B7D5]">
                <th className="py-3 px-4 font-medium">Lead Name</th>
                <th className="py-3 px-4 font-medium">Service Interest</th>
                <th className="py-3 px-4 font-medium">Source</th>
                <th className="py-3 px-4 font-medium text-right">Est. Value</th>
                <th className="py-3 px-4 font-medium">Follow-up</th>
                <th className="py-3 px-4 font-medium">Stage</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#397DFF]/10 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#A8B7D5]">
                    No leads match the current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => {
                  const tone = getStatusTone(lead.status);
                  return (
                    <tr key={lead.id} className="hover:bg-[#192F5B]/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#F5F7FF]">{lead.name}</div>
                        <div className="text-[11px] text-[#A8B7D5]">{lead.phone || lead.email}</div>
                      </td>
                      <td className="py-3 px-4 text-[#F5F7FF]">{lead.service_interest}</td>
                      <td className="py-3 px-4 text-[#A8B7D5]">{lead.source}</td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#16B9FF] tabular-nums">
                        {formatCurrency(lead.estimated_value, currency)}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#A8B7D5] tabular-nums">
                        {formatDateShort(lead.next_follow_up)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          aria-label={`Stage for ${lead.name}`}
                          value={lead.status}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value as Lead['status'])}
                          className={`px-2.5 py-1 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[11px] font-semibold focus:outline-none ${tone.text}`}
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st} className="text-[#F5F7FF] bg-[#080F20]">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead.id)}
                          aria-label={`Delete lead ${lead.name}`}
                          className="p-1.5 rounded-lg text-[#A8B7D5] hover:text-[#FF5F76] hover:bg-[#FF5F76]/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Lead Modal */}
      {modalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#14264A] border border-[#397DFF]/35 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#397DFF]/20 flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#F5F7FF]">Create New Lead</h2>
              <button type="button" onClick={closeModal} className="text-[#A8B7D5] hover:text-[#F5F7FF]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateLead} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Client / Lead Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Aarav Kapoor"
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98..."
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="client@domain.com"
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Lead Source</label>
                  <select
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    <option>Instagram Ads</option>
                    <option>Architectural Referral</option>
                    <option>Google Search</option>
                    <option>Walk-in Studio</option>
                    <option>Website Inquiry</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Service Interest</label>
                  <select
                    value={form.service_interest}
                    onChange={(e) =>
                      setForm({ ...form, service_interest: e.target.value as ServiceCategory })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Estimated Value (₹)</label>
                  <input
                    type="number"
                    value={form.estimated_value}
                    onChange={(e) => setForm({ ...form, estimated_value: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF] font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Assigned Designer</label>
                  <select
                    value={form.assigned_to}
                    onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Next Follow-up</label>
                  <input
                    type="date"
                    value={form.next_follow_up}
                    onChange={(e) => setForm({ ...form, next_follow_up: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#A8B7D5] mb-1">Brief Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Scope, plot size, finish preferences..."
                  className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg bg-[#192F5B] text-[#A8B7D5] hover:text-[#F5F7FF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-[#F5F7FF] font-semibold"
                >
                  {saving ? 'Saving...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

interface CustomersViewProps {
  customers: Customer[];
  currency: CurrencyMode;
  onRefresh: () => Promise<void>;
}

export const CustomersView: React.FC<CustomersViewProps> = ({ customers, currency, onRefresh }) => {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Mumbai',
    property_type: '3BHK Residence',
    status: 'Active',
  });

  const filtered = customers.filter((c) =>
    `${c.name} ${c.city} ${c.property_type}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    await onRefresh();
    setShowAdd(false);
    setForm({ name: '', email: '', phone: '', city: 'Mumbai', property_type: '3BHK Residence', status: 'Active' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Customer Portfolio</h1>
          <p className="text-xs text-[#A8B7D5] mt-0.5">
            Residential &amp; commercial accounts across active and completed engagements.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="relative w-56">
            <Search className="w-4 h-4 text-[#A8B7D5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#14264A] border border-[#397DFF]/25 text-xs text-[#F5F7FF]"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-xs font-semibold text-[#F5F7FF] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((c) => {
          const tone = getStatusTone(c.status);
          return (
            <div
              key={c.id}
              className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display font-semibold text-base text-[#F5F7FF]">{c.name}</h3>
                    <div className="text-xs text-[#A8B7D5] mt-0.5">{c.property_type}</div>
                  </div>
                  <span className={`text-xs font-semibold ${tone.text}`}>{c.status}</span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-[#A8B7D5]">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#16B9FF]" />
                    <span>{c.city}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#16B9FF]" />
                    <span className="truncate">{c.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#16B9FF]" />
                    <span>{c.phone}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#397DFF]/15 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[#A8B7D5]">Lifetime Value: </span>
                  <span className="font-mono font-semibold text-[#26D99B] tabular-nums">
                    {formatCurrency(c.total_spent, currency, true)}
                  </span>
                </div>
                <span className="font-mono text-[#16B9FF] tabular-nums">
                  {c.project_count || 0} projects
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#14264A] border border-[#397DFF]/35 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#397DFF]/20 flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#F5F7FF]">Add Customer</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-[#A8B7D5] hover:text-[#F5F7FF]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block text-[#A8B7D5] mb-1">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Email</label>
                  <input
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">City</label>
                  <input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Property Type</label>
                  <input
                    value={form.property_type}
                    onChange={(e) => setForm({ ...form, property_type: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-lg bg-[#192F5B] text-[#A8B7D5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-[#F5F7FF] font-semibold"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

interface ProjectsViewProps {
  projects: Project[];
  customers: Customer[];
  employees: Employee[];
  currency: CurrencyMode;
  selectedProject: Project | null;
  onSelectProject: (p: Project | null) => void;
  onRefresh: () => Promise<void>;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  customers,
  employees,
  currency,
  selectedProject,
  onSelectProject,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    customer_id: String(customers[0]?.id || 1),
    designer_id: String(employees[0]?.id || 1),
    service_category: 'Interior Design' as ServiceCategory,
    team_scope: 'Design Studio A' as TeamScope,
    project_value: '1800000',
    target_date: '2027-02-15',
  });

  const filtered =
    statusFilter === 'All' ? projects : projects.filter((p) => p.status === statusFilter);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        customer_id: Number(form.customer_id),
        designer_id: Number(form.designer_id),
        project_value: Number(form.project_value),
      }),
    });
    await onRefresh();
    setShowAdd(false);
    setForm({ ...form, name: '' });
  };

  const handleUpdateProject = async (
    projectId: number,
    patch: { status?: ProjectStatus; stage?: string; progress?: number; is_delayed?: number }
  ) => {
    await fetch(`/api/projects/${projectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    await onRefresh();
    onSelectProject(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Projects &amp; Execution</h1>
          <p className="text-xs text-[#A8B7D5] mt-0.5">
            Monitor design milestones, budgets, site delays, and completion velocity.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-xs font-semibold text-[#F5F7FF] flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Launch Project</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {(['All', 'In Design', 'Execution', 'Finishing', 'Completed', 'Delayed'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === st
                ? 'bg-[#397DFF] text-[#F5F7FF]'
                : 'bg-[#14264A] text-[#A8B7D5] hover:text-[#F5F7FF] border border-[#397DFF]/20'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#397DFF]/20 bg-[#080F20]/50 text-[11px] text-[#A8B7D5]">
                <th className="py-3 px-4 font-medium">Project</th>
                <th className="py-3 px-4 font-medium">Service</th>
                <th className="py-3 px-4 font-medium">Designer</th>
                <th className="py-3 px-4 font-medium">Stage &amp; Status</th>
                <th className="py-3 px-4 font-medium text-right">Value</th>
                <th className="py-3 px-4 font-medium text-right">Progress</th>
                <th className="py-3 px-4 font-medium text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#397DFF]/10 text-xs">
              {filtered.map((p) => {
                const tone = getStatusTone(p.status);
                return (
                  <tr
                    key={p.id}
                    onClick={() => onSelectProject(p)}
                    className="hover:bg-[#192F5B]/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#F5F7FF]">{p.name}</div>
                      <div className="text-[11px] text-[#A8B7D5]">{p.customer_name}</div>
                    </td>
                    <td className="py-3 px-4 text-[#F5F7FF]">{p.service_category}</td>
                    <td className="py-3 px-4 text-[#A8B7D5]">{p.designer_name}</td>
                    <td className="py-3 px-4">
                      <div className="text-[#F5F7FF]">{p.stage}</div>
                      <div className={`text-[11px] font-semibold ${tone.text}`}>{p.status}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#F5F7FF] tabular-nums">
                      {formatCurrency(p.project_value, currency, true)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#16B9FF]">
                      {p.progress}%
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectProject(p);
                        }}
                        className="p-1.5 rounded-lg bg-[#192F5B] text-[#16B9FF] hover:bg-[#397DFF]/25"
                        aria-label={`Edit ${p.name}`}
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Project Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#14264A] border border-[#397DFF]/35 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#397DFF]/20 flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#F5F7FF]">Launch New Project</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-[#A8B7D5] hover:text-[#F5F7FF]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddProject} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block text-[#A8B7D5] mb-1">Project Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Oberoi Penthouse Modular Wing"
                  className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Customer</label>
                  <select
                    value={form.customer_id}
                    onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Lead Designer</label>
                  <select
                    value={form.designer_id}
                    onChange={(e) => setForm({ ...form, designer_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Service Category</label>
                  <select
                    value={form.service_category}
                    onChange={(e) =>
                      setForm({ ...form, service_category: e.target.value as ServiceCategory })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    {SERVICES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Contract Value (₹)</label>
                  <input
                    type="number"
                    value={form.project_value}
                    onChange={(e) => setForm({ ...form, project_value: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF] font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-lg bg-[#192F5B] text-[#A8B7D5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-[#F5F7FF] font-semibold"
                >
                  Launch Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Selected Project Update Modal */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          currency={currency}
          onClose={() => onSelectProject(null)}
          onSave={handleUpdateProject}
        />
      )}
    </div>
  );
};

export const ProjectDetailModal: React.FC<{
  project: Project;
  currency: CurrencyMode;
  onClose: () => void;
  onSave: (
    id: number,
    patch: { status?: ProjectStatus; stage?: string; progress?: number; is_delayed?: number }
  ) => Promise<void>;
}> = ({ project, currency, onClose, onSave }) => {
  const [status, setStatus] = useState<ProjectStatus>(project.status);
  const [stage, setStage] = useState(project.stage);
  const [progress, setProgress] = useState(project.progress);
  const [saving, setSaving] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-[#14264A] border border-[#397DFF]/40 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#397DFF]/20 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base text-[#F5F7FF]">{project.name}</h2>
            <p className="text-xs text-[#A8B7D5]">
              {project.customer_name} · {project.service_category}
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#A8B7D5] hover:text-[#F5F7FF]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {project.delay_reason && status === 'Delayed' && (
            <div className="rounded-xl bg-[#FF5F76]/10 border border-[#FF5F76]/30 p-3 flex items-start gap-2 text-[#FF5F76]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Delay Reason: {project.delay_reason}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#192F5B]/70 p-3.5">
            <div>
              <div className="text-[#A8B7D5]">Contract Value</div>
              <div className="font-mono font-bold text-[#F5F7FF] text-sm mt-0.5">
                {formatCurrency(project.project_value, currency, true)}
              </div>
            </div>
            <div>
              <div className="text-[#A8B7D5]">Cost Incurred</div>
              <div className="font-mono font-bold text-[#FFB84D] text-sm mt-0.5">
                {formatCurrency(project.cost_incurred, currency, true)}
              </div>
            </div>
            <div>
              <div className="text-[#A8B7D5]">Target Date</div>
              <div className="font-mono font-bold text-[#16B9FF] text-sm mt-0.5">
                {formatDateShort(project.target_date)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#A8B7D5] mb-1">Project Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
              >
                <option value="In Design">In Design</option>
                <option value="Execution">Execution</option>
                <option value="Finishing">Finishing</option>
                <option value="Completed">Completed</option>
                <option value="Delayed">Delayed</option>
              </select>
            </div>
            <div>
              <label className="block text-[#A8B7D5] mb-1">Current Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
              >
                <option>Concept &amp; 2D</option>
                <option>3D Visualization</option>
                <option>Civil &amp; MEP</option>
                <option>Modular Fabrication</option>
                <option>Final Handover</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[#A8B7D5] mb-1">
              <span>Completion Progress</span>
              <span className="font-mono font-semibold text-[#16B9FF]">{progress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="w-full accent-[#16B9FF]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#192F5B] text-[#A8B7D5]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                await onSave(project.id, {
                  status,
                  stage,
                  progress: status === 'Completed' ? 100 : progress,
                  is_delayed: status === 'Delayed' ? 1 : 0,
                });
                setSaving(false);
              }}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-[#F5F7FF] font-semibold"
            >
              {saving ? 'Updating...' : 'Update Project'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
