import React, { useState } from 'react';
import { Plus, CheckCircle2, X, FileSpreadsheet, Wallet, Clock } from 'lucide-react';
import type { Activity, Customer, Employee, Project, Quotation, ServiceCategory, Transaction } from '../types';
import { formatCurrency, formatDateShort, getStatusTone, type CurrencyMode } from '../utils/format';

export const QuotationsView: React.FC<{
  quotations: Quotation[];
  customers: Customer[];
  currency: CurrencyMode;
  onRefresh: () => Promise<void>;
}> = ({ quotations, customers, currency, onRefresh }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    customer_id: String(customers[0]?.id || 1),
    project_name: '',
    service_category: 'Interior Design' as ServiceCategory,
    amount: '750000',
    margin_pct: '32',
    valid_until: '2026-12-30',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.project_name.trim()) return;
    await fetch('/api/quotations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        customer_id: Number(form.customer_id),
        amount: Number(form.amount),
        margin_pct: Number(form.margin_pct),
      }),
    });
    await onRefresh();
    setShowAdd(false);
    setForm({ ...form, project_name: '' });
  };

  const handleStatus = async (id: number, status: Quotation['status']) => {
    await fetch(`/api/quotations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Quotations &amp; BOQs</h1>
          <p className="text-xs text-[#A8B7D5] mt-0.5">
            Create itemized interior estimates, track margin targets, and manage client approvals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-xs font-semibold text-[#F5F7FF] flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Quotation</span>
        </button>
      </div>

      <div className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#397DFF]/20 bg-[#080F20]/50 text-[11px] text-[#A8B7D5]">
                <th className="py-3 px-4 font-medium">Quote #</th>
                <th className="py-3 px-4 font-medium">Project / Client</th>
                <th className="py-3 px-4 font-medium">Service</th>
                <th className="py-3 px-4 font-medium text-right">Estimate</th>
                <th className="py-3 px-4 font-medium text-right">Margin</th>
                <th className="py-3 px-4 font-medium">Valid Until</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#397DFF]/10 text-xs">
              {quotations.map((q) => {
                const tone = getStatusTone(q.status);
                return (
                  <tr key={q.id} className="hover:bg-[#192F5B]/60 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-[#16B9FF]">
                      <span className="flex items-center gap-1.5">
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        {q.quote_number}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#F5F7FF]">{q.project_name}</div>
                      <div className="text-[11px] text-[#A8B7D5]">{q.customer_name}</div>
                    </td>
                    <td className="py-3 px-4 text-[#A8B7D5]">{q.service_category}</td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-[#F5F7FF] tabular-nums">
                      {formatCurrency(q.amount, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-[#26D99B] tabular-nums">
                      {q.margin_pct}%
                    </td>
                    <td className="py-3 px-4 font-mono text-[#A8B7D5] tabular-nums">
                      {formatDateShort(q.valid_until)}
                    </td>
                    <td className={`py-3 px-4 font-semibold ${tone.text}`}>{q.status}</td>
                    <td className="py-3 px-4 text-right">
                      {q.status !== 'Approved' && (
                        <button
                          type="button"
                          onClick={() => handleStatus(q.id, 'Approved')}
                          className="px-2.5 py-1 rounded-md bg-[#26D99B]/15 text-[#26D99B] hover:bg-[#26D99B]/25 font-medium"
                        >
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#14264A] border border-[#397DFF]/35 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#397DFF]/20 flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#F5F7FF]">Create Quotation</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-[#A8B7D5]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-3 text-xs">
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
                <label className="block text-[#A8B7D5] mb-1">Project / Package Title *</label>
                <input
                  required
                  value={form.project_name}
                  onChange={(e) => setForm({ ...form, project_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Margin (%)</label>
                  <input
                    type="number"
                    value={form.margin_pct}
                    onChange={(e) => setForm({ ...form, margin_pct: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF] font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg bg-[#192F5B] text-[#A8B7D5]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-[#F5F7FF] font-semibold">
                  Issue Quote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const FinanceView: React.FC<{
  transactions: Transaction[];
  projects: Project[];
  currency: CurrencyMode;
  onRefresh: () => Promise<void>;
}> = ({ transactions, projects, currency, onRefresh }) => {
  const [filterType, setFilterType] = useState<'all' | 'revenue' | 'expense' | 'overdue'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    type: 'revenue' as 'revenue' | 'expense',
    category: 'Interior Design',
    project_id: String(projects[0]?.id || ''),
    description: '',
    amount: '350000',
    status: 'Paid' as 'Paid' | 'Pending' | 'Overdue',
    due_date: new Date().toISOString().slice(0, 10),
  });

  const filtered = transactions.filter((t) => {
    if (filterType === 'revenue') return t.type === 'revenue';
    if (filterType === 'expense') return t.type === 'expense';
    if (filterType === 'overdue') return t.status === 'Overdue';
    return true;
  });

  const totalCollected = transactions
    .filter((t) => t.type === 'revenue' && t.status === 'Paid')
    .reduce((a, b) => a + b.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((a, b) => a + b.amount, 0);
  const overdueTotal = transactions
    .filter((t) => t.type === 'revenue' && t.status === 'Overdue')
    .reduce((a, b) => a + b.amount, 0);

  const handleMarkPaid = async (id: number) => {
    await fetch(`/api/transactions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Paid' }),
    });
    await onRefresh();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.description.trim()) return;
    await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        project_id: form.project_id ? Number(form.project_id) : null,
        amount: Number(form.amount),
      }),
    });
    await onRefresh();
    setShowAdd(false);
    setForm({ ...form, description: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Finance &amp; Ledger</h1>
          <p className="text-xs text-[#A8B7D5] mt-0.5">
            Milestone collections, vendor disbursements, overdue receivables, and cashflow.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-xs font-semibold text-[#F5F7FF] flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Record Entry</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-4">
          <div className="text-xs text-[#A8B7D5]">Collected Revenue</div>
          <div className="text-2xl font-display font-bold text-[#26D99B] font-mono tabular-nums mt-1">
            {formatCurrency(totalCollected, currency, true)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-4">
          <div className="text-xs text-[#A8B7D5]">Operating &amp; Site Expenses</div>
          <div className="text-2xl font-display font-bold text-[#F5F7FF] font-mono tabular-nums mt-1">
            {formatCurrency(totalExpenses, currency, true)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#14264A]/85 border border-[#FF5F76]/30 p-4">
          <div className="text-xs text-[#A8B7D5]">Overdue Receivables</div>
          <div className="text-2xl font-display font-bold text-[#FF5F76] font-mono tabular-nums mt-1">
            {formatCurrency(overdueTotal, currency, true)}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {(['all', 'revenue', 'expense', 'overdue'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterType(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              filterType === t
                ? 'bg-[#397DFF] text-[#F5F7FF]'
                : 'bg-[#14264A] text-[#A8B7D5] border border-[#397DFF]/20'
            }`}
          >
            {t === 'all' ? 'All Entries' : t}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#397DFF]/20 bg-[#080F20]/50 text-[11px] text-[#A8B7D5]">
                <th className="py-3 px-4 font-medium">Description</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Due Date</th>
                <th className="py-3 px-4 font-medium text-right">Amount</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#397DFF]/10 text-xs">
              {filtered.map((tx) => {
                const tone = getStatusTone(tx.status);
                return (
                  <tr key={tx.id} className="hover:bg-[#192F5B]/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#F5F7FF] flex items-center gap-2">
                        <Wallet className="w-3.5 h-3.5 text-[#16B9FF] shrink-0" />
                        <span>{tx.description}</span>
                      </div>
                      <div className="text-[11px] text-[#A8B7D5]">
                        {tx.customer_name || tx.project_name || 'Studio Operations'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#A8B7D5]">{tx.category}</td>
                    <td className="py-3 px-4 font-mono text-[#A8B7D5] tabular-nums">
                      {formatDateShort(tx.due_date)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono font-semibold tabular-nums ${
                        tx.type === 'revenue' ? 'text-[#26D99B]' : 'text-[#FF5F76]'
                      }`}
                    >
                      {tx.type === 'revenue' ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </td>
                    <td className={`py-3 px-4 font-semibold ${tone.text}`}>{tx.status}</td>
                    <td className="py-3 px-4 text-right">
                      {tx.status !== 'Paid' && tx.type === 'revenue' && (
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(tx.id)}
                          className="px-2.5 py-1 rounded-md bg-[#26D99B]/15 text-[#26D99B] hover:bg-[#26D99B]/25 font-medium"
                        >
                          Collect
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#14264A] border border-[#397DFF]/35 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#397DFF]/20 flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-[#F5F7FF]">Record Ledger Entry</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-[#A8B7D5]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as 'revenue' | 'expense' })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    <option value="revenue">Revenue</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as 'Paid' | 'Pending' | 'Overdue' })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[#A8B7D5] mb-1">Description *</label>
                <input
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Date</label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg bg-[#192F5B] text-[#A8B7D5]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-[#F5F7FF] font-semibold">
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const ActivitiesView: React.FC<{
  activities: Activity[];
  employees: Employee[];
  onRefresh: () => Promise<void>;
}> = ({ activities, employees, onRefresh }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'Follow-up' as Activity['type'],
    assigned_to: String(employees[0]?.id || 1),
    due_date: new Date().toISOString().slice(0, 10),
    priority: 'High' as Activity['priority'],
    notes: '',
  });

  const handleToggle = async (act: Activity) => {
    await fetch(`/api/activities/${act.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: act.status === 'Pending' ? 'Completed' : 'Pending' }),
    });
    await onRefresh();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, assigned_to: Number(form.assigned_to) }),
    });
    await onRefresh();
    setShowAdd(false);
    setForm({ ...form, title: '', notes: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Activities &amp; Follow-ups</h1>
          <p className="text-xs text-[#A8B7D5] mt-0.5">
            Site inspections, client follow-ups, payment reminders, and team task deadlines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-xs font-semibold text-[#F5F7FF] flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Activity</span>
        </button>
      </div>

      <div className="space-y-3">
        {activities.map((act) => {
          const tone = getStatusTone(act.priority);
          const done = act.status === 'Completed';
          return (
            <div
              key={act.id}
              className={`rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-4 flex items-center justify-between gap-4 ${
                done ? 'opacity-65' : ''
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => handleToggle(act)}
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    done
                      ? 'bg-[#26D99B] border-[#26D99B] text-[#071329]'
                      : 'border-[#397DFF]/45 hover:border-[#16B9FF]'
                  }`}
                  aria-label={`Mark ${act.title} complete`}
                >
                  {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>
                <div className="min-w-0">
                  <div className={`text-sm font-medium ${done ? 'line-through text-[#A8B7D5]' : 'text-[#F5F7FF]'}`}>
                    {act.title}
                  </div>
                  <div className="text-xs text-[#A8B7D5] mt-0.5">
                    {act.type} · Assigned to {act.assigned_name || 'Studio Team'}
                    {act.notes ? ` · ${act.notes}` : ''}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0 text-xs">
                <span className={`font-semibold ${tone.text}`}>{act.priority}</span>
                <span className="font-mono text-[#A8B7D5] tabular-nums flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDateShort(act.due_date)}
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
              <h2 className="font-display font-bold text-base text-[#F5F7FF]">Schedule Activity</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-[#A8B7D5]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block text-[#A8B7D5] mb-1">Task Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as Activity['type'] })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    <option>Follow-up</option>
                    <option>Task Deadline</option>
                    <option>Site Inspection</option>
                    <option>Payment Reminder</option>
                    <option>Design Review</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value as Activity['priority'] })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#A8B7D5] mb-1">Assignee</label>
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
                  <label className="block text-[#A8B7D5] mb-1">Due Date</label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#080F20] border border-[#397DFF]/25 text-[#F5F7FF]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg bg-[#192F5B] text-[#A8B7D5]">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] text-[#F5F7FF] font-semibold">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
