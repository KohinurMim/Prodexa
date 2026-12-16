import React from 'react';
import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Activity,
  CheckCircle2,
  TrendingUp,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import AppShell from '../layouts/AppShell';
import { useAuth } from '../contexts/AuthContext';
import {
  dashboardStats,
  projectProgressSeries,
  upcomingDeadlines,
} from '../data/mockData';

const statIcons = {
  'total-projects': FolderKanban,
  'active-projects': Activity,
  'completed-tasks': CheckCircle2,
  'on-track': TrendingUp,
};

const statStyles = {
  indigo: 'bg-[#EEF0FF] text-[#5B4FE9]',
  emerald: 'bg-[#E6F7ED] text-[#16A34A]',
  amber: 'bg-[#FEF3C7] text-[#D97706]',
  violet: 'bg-[#F3E8FF] text-[#7C3AED]',
};

export default function Dashboard() {
  const { profile } = useAuth();
  const rawName = profile?.full_name || 'there';
  const firstName = rawName.split(' ')[0];

  const overallProgress = 68;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overallProgress / 100) * circumference;

  return (
    <AppShell pageTitle="Dashboard">
      <div className="space-y-6">
        {/* Greeting Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#1E202C]">
              Good Morning, {firstName}!
            </h1>
            <p className="text-sm text-[#6E7180] mt-0.5">
              Here&apos;s what&apos;s happening with your projects today.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5B4FE9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4A3ED6] transition shadow-sm self-start sm:self-auto"
          >
            <span>View Projects</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {dashboardStats.map((stat) => {
            const Icon = statIcons[stat.id] || FolderKanban;
            return (
              <div
                key={stat.id}
                className="rounded-2xl bg-white p-5 border border-[#E6E8F0] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6E7180] mb-2">
                    <Icon className="w-3.5 h-3.5 text-[#5B4FE9]" />
                    <span>{stat.label}</span>
                  </div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#1E202C]">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`h-11 w-11 rounded-2xl flex items-center justify-center ${
                    statStyles[stat.tone] || statStyles.indigo
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Charts & Deadlines Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Project Progress Card (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl bg-white p-5 sm:p-6 border border-[#E6E8F0] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-[#1E202C]">Project Progress</h2>
              <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-semibold text-[#5B4FE9]">
                This Sprint
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-5 pb-5 border-b border-[#F0F1F6]">
              {/* Circular Gauge */}
              <div className="relative h-22 w-22 shrink-0 flex items-center justify-center">
                <svg className="h-22 w-22 -rotate-90" viewBox="0 0 84 84">
                  <circle
                    cx="42"
                    cy="42"
                    r={radius}
                    fill="none"
                    stroke="#EEF0FF"
                    strokeWidth="7"
                  />
                  <circle
                    cx="42"
                    cy="42"
                    r={radius}
                    fill="none"
                    stroke="#5B4FE9"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <span className="absolute text-base font-extrabold text-[#1E202C]">
                  {overallProgress}%
                </span>
              </div>

              <div>
                <p className="text-sm font-bold text-[#1E202C]">Overall Progress</p>
                <p className="text-xs font-semibold text-[#16A34A] mt-0.5">
                  ↑ 12% from last week
                </p>
                <p className="text-xs text-[#6E7180] mt-1.5 leading-relaxed">
                  Consistent milestone completion across active university and team projects.
                </p>
              </div>
            </div>

            {/* Area Chart */}
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={projectProgressSeries}
                  margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="prodexaProgressFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5B4FE9" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#5B4FE9" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F1F6" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#6E7180' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: '#6E7180' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E6E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="progress"
                    stroke="#5B4FE9"
                    strokeWidth={2.5}
                    fill="url(#prodexaProgressFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Upcoming Deadlines Card (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl bg-white p-5 sm:p-6 border border-[#E6E8F0] shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-base font-bold text-[#1E202C]">Upcoming Deadlines</h2>
                <Link
                  to="/projects"
                  className="text-xs font-semibold text-[#5B4FE9] hover:underline"
                >
                  View All →
                </Link>
              </div>

              <div className="space-y-3.5">
                {upcomingDeadlines.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#EEF0F6] bg-[#FAFBFD] p-3.5 flex items-start gap-3 hover:border-[#5B4FE9]/30 transition"
                  >
                    <span
                      className="mt-1.5 h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.dotColor }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#1E202C] truncate">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-[#6E7180] mt-1">
                        <Clock className="w-3.5 h-3.5 text-[#6E7180]" />
                        <span>{item.dueText}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#F0F1F6] flex items-center justify-between text-xs text-[#6E7180]">
              <span>3 milestones due soon</span>
              <span className="font-semibold text-[#5B4FE9]">Prodexa Sprint</span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}