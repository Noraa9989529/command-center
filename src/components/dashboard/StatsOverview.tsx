'use client';

import { AppState } from '@/lib/types';

interface StatsOverviewProps {
  state: AppState;
}

export default function StatsOverview({ state }: StatsOverviewProps) {
  const activeProjects = state.projects.filter(
    (p) => p.status === 'building' || p.status === 'planning'
  ).length;
  const completedProjects = state.projects.filter((p) => p.status === 'completed').length;
  const totalIdeas = state.brainDumps.filter((d) => d.status === 'raw' || d.status === 'kept').length;
  const totalPrompts = state.prompts.length;

  const stats = [
    {
      label: 'Active Builds',
      value: activeProjects,
      iconBg: 'bg-amber-50 dark:bg-amber-500/10',
      iconColor: 'text-amber-600 dark:text-amber-400',
      icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
    },
    {
      label: 'Completed',
      value: completedProjects,
      iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      label: 'Ideas Captured',
      value: totalIdeas,
      iconBg: 'bg-purple-50 dark:bg-purple-500/10',
      iconColor: 'text-purple-600 dark:text-purple-400',
      icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
    },
    {
      label: 'Prompts Saved',
      value: totalPrompts,
      iconBg: 'bg-blue-50 dark:bg-blue-500/10',
      iconColor: 'text-blue-600 dark:text-blue-400',
      icon: 'M13 10V3L4 14h7v7l9-11h-7z',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-card border border-edge rounded-xl p-4 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-2">
            <div
              className={`w-9 h-9 rounded-lg ${stat.iconBg} flex items-center justify-center`}
            >
              <svg className={`w-4 h-4 ${stat.iconColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
              </svg>
            </div>
            <div>
              <div className="text-2xl font-bold text-heading">{stat.value}</div>
            </div>
          </div>
          <div className="text-xs text-sub">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
