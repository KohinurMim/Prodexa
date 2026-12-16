import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Clock3,
  Target,
  Timer,
  TrendingUp,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';

const reportSeries = {
  'Last 7 Days': [
    { label: 'Mon', hours: 6.5 },
    { label: 'Tue', hours: 7.2 },
    { label: 'Wed', hours: 6.8 },
    { label: 'Thu', hours: 8.1 },
    { label: 'Fri', hours: 8.6 },
    { label: 'Sat', hours: 5.4 },
    { label: 'Sun', hours: 4.8 },
  ],
  'Last 30 Days': [
    { label: 'Nov 1', hours: 5.2 },
    { label: 'Nov 8', hours: 7.8 },
    { label: 'Nov 15', hours: 6.4 },
    { label: 'Nov 22', hours: 9.1 },
    { label: 'Nov 30', hours: 8.6 },
  ],
  'Last 90 Days': [
    { label: 'Sep 23', hours: 4.8 },
    { label: 'Oct 7', hours: 6.2 },
    { label: 'Oct 21', hours: 5.7 },
    { label: 'Nov 4', hours: 8.1 },
    { label: 'Nov 18', hours: 7.3 },
    { label: 'Dec 2', hours: 9.4 },
    { label: 'Dec 16', hours: 8.6 },
  ],
};

const statCards = [
  { label: 'Total Hours', value: '124h', note: 'Across all projects', icon: Clock3, tone: 'bg-[#EEF0FF] text-[#5B4FE9]' },
  { label: 'This Week', value: '+12%', note: 'vs. previous week', icon: TrendingUp, tone: 'bg-[#E6F7ED] text-[#16A34A]' },
  { label: 'Daily Average', value: '8.6h', note: 'Tracked work time', icon: Timer, tone: 'bg-[#EAF3FF] text-[#3674CB]' },
];

export default function Reports() {
  const [range, setRange] = useState('Last 30 Days');
  const series = reportSeries[range];
  const productivity = 92;
  const radius = 31;
  const circumference = 2 * Math.PI * radius;

  return (
    <AppShell pageTitle="Reports">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#85889A]">
              Workspace / Analytics
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1E202C]">
              Time Tracking &amp; Reports
            </h1>
            <p className="mt-1 text-sm text-[#6E7180]">
              Understand where your team&apos;s time goes and how work is progressing.
            </p>
          </div>
          <label className="flex items-center gap-2 self-start rounded-xl border border-[#E6E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#55586A] shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:self-auto">
            <span className="sr-only">Report date range</span>
            <Clock3 className="h-4 w-4 text-[#5B4FE9]" />
            <select
              value={range}
              onChange={(event) => setRange(event.target.value)}
              className="cursor-pointer bg-transparent outline-none"
            >
              {Object.keys(reportSeries).map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <article
                key={stat.label}
                className="flex items-center justify-between rounded-2xl border border-[#E6E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
              >
                <div>
                  <p className="mb-2 text-xs font-semibold text-[#6E7180]">{stat.label}</p>
                  <p className="text-2xl font-extrabold text-[#1E202C]">{stat.value}</p>
                  <p className="mt-1 text-[10px] text-[#85889A]">{stat.note}</p>
                </div>
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${stat.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </article>
            );
          })}
        </div>

        <div className="grid items-stretch gap-5 lg:grid-cols-12">
          <section className="rounded-2xl border border-[#E6E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6 lg:col-span-8">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#1E202C]">Time Tracking</h2>
                <p className="mt-1 text-xs text-[#85889A]">Hours logged by your team</p>
              </div>
              <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-[10px] font-semibold text-[#5B4FE9]">
                {range}
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="prodexaHoursFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5B4FE9" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#5B4FE9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F1F6" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: '#85889A' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 12]}
                    tickFormatter={(value) => `${value}h`}
                    tick={{ fontSize: 10, fill: '#85889A' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} hours`, 'Time tracked']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E6E8F0', fontSize: '11px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    stroke="#5B4FE9"
                    strokeWidth={2.5}
                    fill="url(#prodexaHoursFill)"
                    activeDot={{ r: 5, fill: '#5B4FE9', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E6E8F0] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6 lg:col-span-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#1E202C]">Productivity Insights</h2>
                <p className="mt-1 text-xs text-[#85889A]">Team performance this month</p>
              </div>
              <Target className="h-4 w-4 text-[#5B4FE9]" />
            </div>
            <div className="my-5 flex items-center gap-4 rounded-xl bg-[#FAFBFD] p-4">
              <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 76 76" aria-hidden="true">
                  <circle cx="38" cy="38" r={radius} fill="none" stroke="#EEF0FF" strokeWidth="7" />
                  <circle
                    cx="38"
                    cy="38"
                    r={radius}
                    fill="none"
                    stroke="#34B98A"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - productivity / 100)}
                  />
                </svg>
                <span className="absolute text-base font-extrabold text-[#1E202C]">{productivity}%</span>
              </div>
              <div>
                <p className="text-sm font-bold text-[#292B3A]">You&apos;re on track!</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#85889A]">
                  Great productivity this month. Your team is meeting its goals.
                </p>
                <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[#16835A]">
                  <ArrowUpRight className="h-3 w-3" />
                  8% above last month
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
