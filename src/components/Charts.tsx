import React, { useState } from 'react';
import type { MonthlyTrajectoryPoint, WeeklyPulsePoint } from '../types';
import { formatCurrency, type CurrencyMode } from '../utils/format';

interface PulseChartProps {
  series: WeeklyPulsePoint[];
}

export const BusinessGrowthPulseChart: React.FC<PulseChartProps> = ({ series }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showLeads, setShowLeads] = useState(true);
  const [showConverted, setShowConverted] = useState(true);

  const maxVal = Math.max(
    4,
    ...series.map((d) => Math.max(showLeads ? d.leads : 0, showConverted ? d.converted : 0))
  );

  const width = 520;
  const height = 210;
  const padL = 28;
  const padR = 12;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const step = plotW / Math.max(1, series.length);

  return (
    <div className="space-y-3">
      {/* Interactive Legend */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLeads((v) => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors flex items-center gap-1.5 ${
              showLeads
                ? 'bg-[#397DFF]/15 border-[#397DFF]/40 text-[#F5F7FF]'
                : 'bg-transparent border-[#397DFF]/15 text-[#A8B7D5]/60'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-[#397DFF] to-[#16B9FF]" />
            <span>Weekly Leads</span>
          </button>
          <button
            type="button"
            onClick={() => setShowConverted((v) => !v)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors flex items-center gap-1.5 ${
              showConverted
                ? 'bg-[#925BFF]/15 border-[#925BFF]/40 text-[#F5F7FF]'
                : 'bg-transparent border-[#397DFF]/15 text-[#A8B7D5]/60'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-[#925BFF] to-[#26D99B]" />
            <span>Converted</span>
          </button>
        </div>

        {hoveredIdx !== null && series[hoveredIdx] && (
          <div className="text-[11px] text-[#16B9FF] font-mono tabular-nums">
            {series[hoveredIdx].week}: {series[hoveredIdx].leads} leads · {series[hoveredIdx].converted} won ({series[hoveredIdx].conversionRate}%)
          </div>
        )}
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
          <defs>
            <linearGradient id="leadBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16B9FF" />
              <stop offset="100%" stopColor="#397DFF" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="convBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#26D99B" />
              <stop offset="100%" stopColor="#925BFF" stopOpacity="0.65" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
            const y = padT + plotH * (1 - frac);
            const label = Math.round(maxVal * frac);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  x2={width - padR}
                  y1={y}
                  y2={y}
                  stroke="#397DFF"
                  strokeOpacity="0.14"
                  strokeDasharray={frac === 0 ? undefined : '3 3'}
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-[#A8B7D5]/70 text-[10px] font-mono"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {series.map((d, i) => {
            const cx = padL + i * step + step / 2;
            const barW = Math.min(16, step * 0.28);
            const leadsH = showLeads ? (d.leads / maxVal) * plotH : 0;
            const convH = showConverted ? (d.converted / maxVal) * plotH : 0;
            const isHovered = hoveredIdx === i;

            return (
              <g
                key={d.week}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <rect
                    x={padL + i * step + 2}
                    y={padT}
                    width={step - 4}
                    height={plotH}
                    rx={6}
                    fill="#397DFF"
                    fillOpacity="0.09"
                  />
                )}

                {showLeads && (
                  <rect
                    x={cx - barW - 2}
                    y={padT + plotH - leadsH}
                    width={barW}
                    height={Math.max(2, leadsH)}
                    rx={4}
                    fill="url(#leadBarGrad)"
                    opacity={hoveredIdx === null || isHovered ? 1 : 0.55}
                  />
                )}

                {showConverted && (
                  <rect
                    x={cx + 2}
                    y={padT + plotH - convH}
                    width={barW}
                    height={Math.max(2, convH)}
                    rx={4}
                    fill="url(#convBarGrad)"
                    opacity={hoveredIdx === null || isHovered ? 1 : 0.55}
                  />
                )}

                <text
                  x={cx}
                  y={height - 12}
                  textAnchor="middle"
                  className={`text-[10px] font-mono ${
                    isHovered ? 'fill-[#16B9FF] font-semibold' : 'fill-[#A8B7D5]/80'
                  }`}
                >
                  {d.week.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

interface TrajectoryChartProps {
  series: MonthlyTrajectoryPoint[];
  currency: CurrencyMode;
}

export const RevenueTrajectoryChart: React.FC<TrajectoryChartProps> = ({ series, currency }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeLines, setActiveLines] = useState({
    revenue: true,
    expenses: true,
    netProfit: true,
  });

  const width = 540;
  const height = 210;
  const padL = 46;
  const padR = 14;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allVals = series.flatMap((p) => [
    activeLines.revenue ? p.revenue : 0,
    activeLines.expenses ? p.expenses : 0,
    activeLines.netProfit ? p.netProfit : 0,
  ]);
  const maxVal = Math.max(100000, ...allVals);
  const minVal = Math.min(0, ...allVals);
  const range = Math.max(1, maxVal - minVal);

  const getX = (i: number) =>
    series.length <= 1 ? padL + plotW / 2 : padL + (i / (series.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - ((val - minVal) / range) * plotH;

  const buildPath = (getter: (p: MonthlyTrajectoryPoint) => number) =>
    series
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(getter(p)).toFixed(1)}`)
      .join(' ');

  const buildArea = (getter: (p: MonthlyTrajectoryPoint) => number) => {
    if (series.length === 0) return '';
    const line = buildPath(getter);
    const baseY = getY(0);
    return `${line} L ${getX(series.length - 1).toFixed(1)} ${baseY.toFixed(1)} L ${getX(0).toFixed(1)} ${baseY.toFixed(1)} Z`;
  };

  return (
    <div className="space-y-3">
      {/* Interactive Legend */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { key: 'revenue', label: 'Revenue', color: '#16B9FF' },
              { key: 'expenses', label: 'Expenses', color: '#FF5F76' },
              { key: 'netProfit', label: 'Net Profit', color: '#26D99B' },
            ] as const
          ).map((item) => {
            const on = activeLines[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveLines((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors flex items-center gap-1.5 ${
                  on
                    ? 'bg-[#192F5B] border-[#397DFF]/35 text-[#F5F7FF]'
                    : 'bg-transparent border-[#397DFF]/15 text-[#A8B7D5]/55'
                }`}
              >
                <span className="w-2.5 h-0.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {hoveredIdx !== null && series[hoveredIdx] && (
          <div className="text-[11px] font-mono tabular-nums text-[#F5F7FF]">
            <span className="text-[#A8B7D5]">{series[hoveredIdx].month}: </span>
            <span className="text-[#16B9FF]">R {formatCurrency(series[hoveredIdx].revenue, currency, true)}</span>
            <span className="text-[#A8B7D5]"> · </span>
            <span className="text-[#FF5F76]">E {formatCurrency(series[hoveredIdx].expenses, currency, true)}</span>
            <span className="text-[#A8B7D5]"> · </span>
            <span className="text-[#26D99B]">P {formatCurrency(series[hoveredIdx].netProfit, currency, true)}</span>
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
        <defs>
          <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#16B9FF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#16B9FF" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
          const val = minVal + range * frac;
          const y = getY(val);
          return (
            <g key={idx}>
              <line
                x1={padL}
                x2={width - padR}
                y1={y}
                y2={y}
                stroke="#397DFF"
                strokeOpacity="0.14"
                strokeDasharray={frac === 0 ? undefined : '3 3'}
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-[#A8B7D5]/70 text-[10px] font-mono"
              >
                {formatCurrency(val, currency, true)}
              </text>
            </g>
          );
        })}

        {activeLines.revenue && series.length > 0 && (
          <path d={buildArea((p) => p.revenue)} fill="url(#revAreaGrad)" />
        )}

        {activeLines.revenue && series.length > 0 && (
          <path
            d={buildPath((p) => p.revenue)}
            fill="none"
            stroke="#16B9FF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}

        {activeLines.expenses && series.length > 0 && (
          <path
            d={buildPath((p) => p.expenses)}
            fill="none"
            stroke="#FF5F76"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
        )}

        {activeLines.netProfit && series.length > 0 && (
          <path
            d={buildPath((p) => p.netProfit)}
            fill="none"
            stroke="#26D99B"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}

        {series.map((p, i) => {
          const x = getX(i);
          const isHovered = hoveredIdx === i;
          return (
            <g
              key={p.monthKey}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              {isHovered && (
                <line
                  x1={x}
                  x2={x}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="#16B9FF"
                  strokeOpacity="0.35"
                  strokeDasharray="3 3"
                />
              )}

              <rect
                x={x - 22}
                y={padT}
                width={44}
                height={plotH}
                fill="transparent"
              />

              {activeLines.revenue && (
                <circle
                  cx={x}
                  cy={getY(p.revenue)}
                  r={isHovered ? 5 : 3.2}
                  fill="#16B9FF"
                  stroke="#071329"
                  strokeWidth="1.5"
                />
              )}

              {activeLines.expenses && (
                <circle
                  cx={x}
                  cy={getY(p.expenses)}
                  r={isHovered ? 4.5 : 2.8}
                  fill="#FF5F76"
                  stroke="#071329"
                  strokeWidth="1.5"
                />
              )}

              {activeLines.netProfit && (
                <circle
                  cx={x}
                  cy={getY(p.netProfit)}
                  r={isHovered ? 5 : 3.2}
                  fill="#26D99B"
                  stroke="#071329"
                  strokeWidth="1.5"
                />
              )}

              <text
                x={x}
                y={height - 12}
                textAnchor="middle"
                className={`text-[10px] font-mono ${
                  isHovered ? 'fill-[#16B9FF] font-semibold' : 'fill-[#A8B7D5]/80'
                }`}
              >
                {p.month.split(' ')[0]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface HealthGaugeProps {
  score: number;
  onTimeRate: number;
  collectionRate: number;
}

export const PerformanceHealthGauge: React.FC<HealthGaugeProps> = ({
  score,
  onTimeRate,
  collectionRate,
}) => {
  const radius = 56;
  const circumference = Math.PI * radius; // Semi-circle arc
  const clamped = Math.max(0, Math.min(100, score));
  const dashOffset = circumference * (1 - clamped / 100);

  const statusLabel =
    clamped >= 80 ? 'Optimal Velocity' : clamped >= 60 ? 'Steady Operations' : 'Needs Attention';
  const statusColor =
    clamped >= 80 ? '#26D99B' : clamped >= 60 ? '#FFB84D' : '#FF5F76';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-44 h-28 flex items-end justify-center">
        <svg viewBox="0 0 150 92" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="healthArcGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#397DFF" />
              <stop offset="55%" stopColor="#16B9FF" />
              <stop offset="100%" stopColor="#26D99B" />
            </linearGradient>
          </defs>
          <path
            d="M 19 78 A 56 56 0 0 1 131 78"
            fill="none"
            stroke="#192F5B"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 19 78 A 56 56 0 0 1 131 78"
            fill="none"
            stroke="url(#healthArcGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>

        <div className="absolute bottom-1 text-center">
          <div className="text-3xl font-display font-bold text-[#F5F7FF] tabular-nums leading-none">
            {clamped}%
          </div>
          <div className="text-[11px] font-medium mt-1" style={{ color: statusColor }}>
            {statusLabel}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full mt-4 pt-3 border-t border-[#397DFF]/15 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#A8B7D5]">On-Time Sites</span>
          <span className="font-mono font-semibold text-[#F5F7FF] tabular-nums">{onTimeRate}%</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#A8B7D5]">Collection</span>
          <span className="font-mono font-semibold text-[#26D99B] tabular-nums">{collectionRate}%</span>
        </div>
      </div>
    </div>
  );
};
