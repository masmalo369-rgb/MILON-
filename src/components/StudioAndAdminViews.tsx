import React, { useState } from 'react';
import {
  Compass,
  Star,
  Download,
  FileText,
  Megaphone,
  TrendingUp,
  Check,
  Sliders,
  Copy,
  Eye,
  X,
} from 'lucide-react';
import type {
  DashboardData,
  DocumentRecord,
  Employee,
  MarketingCampaign,
  Project,
} from '../types';
import { formatCurrency, formatDateShort, getStatusTone, type CurrencyMode } from '../utils/format';

export const DesignStudioView: React.FC<{
  projects: Project[];
  currency: CurrencyMode;
  onSelectProject: (p: Project) => void;
}> = ({ projects, currency, onSelectProject }) => {
  const studioShowcase = projects.filter((p) => p.thumbnail_url);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Design Studio</h1>
        <p className="text-xs text-[#A8B7D5] mt-0.5">
          Active architectural concepts, 3D dusk elevations, and bespoke interior visualizations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {studioShowcase.map((proj) => {
          const tone = getStatusTone(proj.status);
          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => onSelectProject(proj)}
              className="text-left rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 hover:border-[#16B9FF]/55 overflow-hidden transition-all group flex flex-col"
            >
              <div className="relative h-48 w-full bg-[#080F20] overflow-hidden">
                {proj.thumbnail_url ? (
                  <img
                    src={proj.thumbnail_url}
                    alt={proj.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#16B9FF]">
                    <Compass className="w-8 h-8" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#071329] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#16B9FF]">{proj.service_category}</span>
                  <span className={`text-xs font-semibold ${tone.text}`}>{proj.status}</span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                <div>
                  <h3 className="font-display font-semibold text-base text-[#F5F7FF]">{proj.name}</h3>
                  <p className="text-xs text-[#A8B7D5] mt-0.5">
                    {proj.customer_name} · Lead: {proj.designer_name}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#397DFF]/15 flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-[#F5F7FF] font-semibold">
                    {formatCurrency(proj.project_value, currency, true)}
                  </span>
                  <span className="text-[#26D99B]">{proj.progress}% Complete</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const EmployeesView: React.FC<{ employees: Employee[] }> = ({ employees }) => (
  <div className="space-y-5">
    <div>
      <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Studio Team &amp; Architects</h1>
      <p className="text-xs text-[#A8B7D5] mt-0.5">
        Designer workload capacity, active project assignments, and client satisfaction scores.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {employees.map((emp) => (
        <div
          key={emp.id}
          className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#397DFF] to-[#925BFF] flex items-center justify-center font-display font-bold text-sm text-[#F5F7FF]">
                {emp.avatar_initials}
              </div>
              <div>
                <h3 className="font-display font-semibold text-base text-[#F5F7FF]">{emp.name}</h3>
                <div className="text-xs text-[#16B9FF]">{emp.role}</div>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs font-mono font-semibold text-[#FFB84D]">
              <Star className="w-3.5 h-3.5 fill-[#FFB84D]" />
              <span>{emp.rating.toFixed(1)}</span>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-[#A8B7D5]">
              <span>Division</span>
              <span className="text-[#F5F7FF] font-medium">{emp.team_scope}</span>
            </div>
            <div className="flex justify-between text-[#A8B7D5]">
              <span>Active Projects</span>
              <span className="font-mono font-semibold text-[#16B9FF] tabular-nums">
                {emp.active_projects || 0}
              </span>
            </div>
            <div>
              <div className="flex justify-between text-[#A8B7D5] mb-1">
                <span>Capacity Utilization</span>
                <span className="font-mono text-[#F5F7FF] tabular-nums">{emp.active_capacity}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#080F20] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#397DFF] to-[#16B9FF]"
                  style={{ width: `${emp.active_capacity}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#397DFF]/15 text-[11px] text-[#A8B7D5] flex justify-between">
            <span>{emp.email}</span>
            <span>{emp.phone}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const MarketingView: React.FC<{
  campaigns: MarketingCampaign[];
  currency: CurrencyMode;
}> = ({ campaigns, currency }) => (
  <div className="space-y-5">
    <div>
      <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Marketing &amp; Acquisition</h1>
      <p className="text-xs text-[#A8B7D5] mt-0.5">
        Channel performance, lead acquisition cost, and campaign return on investment.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {campaigns.map((camp) => {
        const tone = getStatusTone(camp.status);
        const convRate =
          camp.leads_generated > 0
            ? ((camp.conversions / camp.leads_generated) * 100).toFixed(1)
            : '0.0';
        return (
          <div
            key={camp.id}
            className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#925BFF]/20 border border-[#925BFF]/35 flex items-center justify-center text-[#925BFF] shrink-0">
                  <Megaphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-base text-[#F5F7FF]">{camp.name}</h3>
                  <div className="text-xs text-[#A8B7D5]">
                    {camp.channel} · Started {formatDateShort(camp.start_date)}
                  </div>
                </div>
              </div>
              <span className={`text-xs font-semibold ${tone.text}`}>{camp.status}</span>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-3 border-t border-[#397DFF]/15 text-xs">
              <div>
                <div className="text-[#A8B7D5]">Budget</div>
                <div className="font-mono font-semibold text-[#F5F7FF] tabular-nums mt-0.5">
                  {formatCurrency(camp.budget, currency, true)}
                </div>
              </div>
              <div>
                <div className="text-[#A8B7D5]">Leads</div>
                <div className="font-mono font-semibold text-[#16B9FF] tabular-nums mt-0.5">
                  {camp.leads_generated}
                </div>
              </div>
              <div>
                <div className="text-[#A8B7D5]">Conv.</div>
                <div className="font-mono font-semibold text-[#26D99B] tabular-nums mt-0.5">
                  {camp.conversions} ({convRate}%)
                </div>
              </div>
              <div>
                <div className="text-[#A8B7D5]">ROI</div>
                <div className="font-mono font-semibold text-[#26D99B] tabular-nums mt-0.5 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {camp.roi_pct}%
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const ReportsView: React.FC<{
  dashboardData: DashboardData;
  projects: Project[];
  currency: CurrencyMode;
}> = ({ dashboardData, projects, currency }) => {
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const buildCsv = () => {
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Project', 'Customer', 'Service', 'Status', 'Value', 'Cost', 'Progress'];
    const rows = projects.map((p) => [
      esc(p.name),
      esc(p.customer_name || ''),
      esc(p.service_category),
      esc(p.status),
      p.project_value,
      p.cost_incurred,
      `${p.progress}%`,
    ]);
    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  };

  const exportCsv = () => {
    const csv = buildCsv();
    const filename = `biswaz-executive-report-${new Date().toISOString().slice(0, 10)}.csv`;
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Delay revocation so desktop browsers inside iframes finish reading the blob
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  const handleCopyCsv = async () => {
    const csv = buildCsv();
    try {
      await navigator.clipboard.writeText(csv);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setPreviewOpen(true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Executive Reports</h1>
          <p className="text-xs text-[#A8B7D5] mt-0.5">
            Service-line profitability, revenue share, and downloadable project ledger exports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-[#14264A] hover:bg-[#192F5B] border border-[#397DFF]/30 text-xs font-medium text-[#A8B7D5] hover:text-[#F5F7FF] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5 text-[#16B9FF]" />
            <span>Preview CSV</span>
          </button>
          <button
            type="button"
            onClick={handleCopyCsv}
            className="px-3.5 py-2 rounded-lg bg-[#14264A] hover:bg-[#192F5B] border border-[#397DFF]/30 text-xs font-medium text-[#A8B7D5] hover:text-[#F5F7FF] flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#26D99B]" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#16B9FF]" />
            )}
            <span>{copied ? 'Copied!' : 'Copy CSV'}</span>
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#397DFF] to-[#16B9FF] hover:brightness-110 text-xs font-semibold text-[#F5F7FF] flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-[#14264A] border border-[#397DFF]/35 shadow-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#397DFF]/20 flex items-center justify-between">
              <span className="font-display font-semibold text-sm text-[#F5F7FF]">
                Executive CSV Report Preview
              </span>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="text-[#A8B7D5] hover:text-[#F5F7FF]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <pre className="p-3 rounded-xl bg-[#080F20] border border-[#397DFF]/20 text-[11px] font-mono text-[#A8B7D5] overflow-x-auto max-h-72">
                {buildCsv()}
              </pre>
              <div className="flex items-center justify-between gap-2 text-xs">
                <a
                  href="/api/reports/export"
                  download={`biswaz-executive-report-${new Date().toISOString().slice(0, 10)}.csv`}
                  className="text-[#16B9FF] hover:underline"
                >
                  Direct Server CSV Link
                </a>
                <button
                  type="button"
                  onClick={handleCopyCsv}
                  className="px-3.5 py-1.5 rounded-lg bg-[#397DFF] text-[#F5F7FF] font-semibold"
                >
                  {copied ? 'Copied to Clipboard' : 'Copy CSV'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#397DFF]/15 text-sm font-display font-semibold text-[#F5F7FF]">
          Service-Line Profitability Matrix
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#397DFF]/20 bg-[#080F20]/50 text-[11px] text-[#A8B7D5]">
                <th className="py-3 px-4 font-medium">Service Line</th>
                <th className="py-3 px-4 font-medium text-right">Projects</th>
                <th className="py-3 px-4 font-medium text-right">Collected Revenue</th>
                <th className="py-3 px-4 font-medium text-right">Revenue Share</th>
                <th className="py-3 px-4 font-medium text-right">Avg Gross Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#397DFF]/10 text-xs">
              {dashboardData.servicePerformance.map((svc) => (
                <tr key={svc.service} className="hover:bg-[#192F5B]/60">
                  <td className="py-3 px-4 font-semibold text-[#F5F7FF]">{svc.service}</td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#A8B7D5]">
                    {svc.projectCount}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#16B9FF]">
                    {formatCurrency(svc.revenue, currency)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F5F7FF]">
                    {svc.sharePct}%
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums text-[#26D99B]">
                    {svc.avgMargin}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const DocumentsView: React.FC<{ documents: DocumentRecord[] }> = ({ documents }) => (
  <div className="space-y-5">
    <div>
      <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Architectural Documents</h1>
      <p className="text-xs text-[#A8B7D5] mt-0.5">
        Centralized repository for 2D CAD plans, 3D render packs, BOQs, and client contracts.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {documents.map((doc) => {
        const tone = getStatusTone(doc.status);
        return (
          <div
            key={doc.id}
            className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#397DFF]/15 border border-[#397DFF]/30 flex items-center justify-center text-[#16B9FF] shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#F5F7FF] leading-snug">{doc.title}</div>
                <div className="text-xs text-[#A8B7D5] mt-0.5">
                  {doc.doc_type} · {doc.project_name || 'Studio General'}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#397DFF]/15 flex items-center justify-between text-[11px]">
              <span className="text-[#A8B7D5] font-mono">
                {doc.file_size} · {formatDateShort(doc.updated_at)}
              </span>
              <span className={`font-semibold ${tone.text}`}>{doc.status}</span>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const SettingsView: React.FC<{
  currency: CurrencyMode;
  onChangeCurrency: (c: CurrencyMode) => void;
}> = ({ currency, onChangeCurrency }) => {
  const [savedNotice, setSavedNotice] = useState(false);

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="font-display font-bold text-2xl text-[#F5F7FF]">Workspace Settings</h1>
        <p className="text-xs text-[#A8B7D5] mt-0.5">
          Configure BISWAZ Interior &amp; Home Plan command center preferences.
        </p>
      </div>

      <div className="rounded-2xl bg-[#14264A]/85 border border-[#397DFF]/25 p-5 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-[#397DFF]/15">
          <Sliders className="w-5 h-5 text-[#16B9FF]" />
          <div>
            <div className="text-sm font-semibold text-[#F5F7FF]">Financial Display Currency</div>
            <div className="text-xs text-[#A8B7D5]">
              Choose how contract values, revenue trajectories, and invoices are formatted.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              { id: 'INR', title: 'Indian Rupee (INR ₹)', desc: 'Lakhs & Crores executive formatting' },
              { id: 'USD', title: 'US Dollar (USD $)', desc: 'Converted international display' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onChangeCurrency(opt.id);
                setSavedNotice(true);
                setTimeout(() => setSavedNotice(false), 2000);
              }}
              className={`text-left rounded-xl p-4 border transition-all flex items-start justify-between ${
                currency === opt.id
                  ? 'bg-[#397DFF]/20 border-[#16B9FF] text-[#F5F7FF]'
                  : 'bg-[#192F5B]/50 border-[#397DFF]/20 text-[#A8B7D5] hover:text-[#F5F7FF]'
              }`}
            >
              <div>
                <div className="text-sm font-semibold">{opt.title}</div>
                <div className="text-xs opacity-80 mt-0.5">{opt.desc}</div>
              </div>
              {currency === opt.id && <Check className="w-4 h-4 text-[#26D99B] shrink-0" />}
            </button>
          ))}
        </div>

        {savedNotice && (
          <div className="text-xs text-[#26D99B] flex items-center gap-1.5">
            <Check className="w-4 h-4" />
            <span>Display preference updated across all dashboard views.</span>
          </div>
        )}
      </div>
    </div>
  );
};
