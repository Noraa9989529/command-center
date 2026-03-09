'use client';

import Link from 'next/link';
import { AppState } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';

interface RecentActivityProps {
  state: AppState;
}

const typeIcons: Record<string, { icon: string; color: string }> = {
  created: { icon: '\u2726', color: 'text-blue-600 dark:text-blue-400' },
  updated: { icon: '\u21BB', color: 'text-sub' },
  completed: { icon: '\u2713', color: 'text-emerald-600 dark:text-emerald-400' },
  status_change: { icon: '\u2192', color: 'text-amber-600 dark:text-amber-400' },
  brain_dump: { icon: '\u{1F4AD}', color: 'text-purple-600 dark:text-purple-400' },
  prompt_added: { icon: '\u26A1', color: 'text-amber-600 dark:text-amber-400' },
};

export default function RecentActivity({ state }: RecentActivityProps) {
  const recent = state.activityLog.slice(0, 8);

  return (
    <div className="bg-card border border-edge rounded-xl p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-body mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        Recent Activity
      </h2>

      <div className="space-y-1">
        {recent.map((entry) => {
          const conf = typeIcons[entry.type] || typeIcons.updated;
          return (
            <div
              key={entry.id}
              className="flex items-start gap-3 py-2 border-b border-edge-soft last:border-0"
            >
              <span className={`${conf.color} text-sm mt-0.5 shrink-0 w-5 text-center`}>
                {conf.icon}
              </span>
              <div className="flex-1 min-w-0">
                {entry.projectId ? (
                  <Link
                    href={`/projects/${entry.projectId}`}
                    className="text-sm text-body hover:text-heading transition-colors line-clamp-1"
                  >
                    {entry.description}
                  </Link>
                ) : (
                  <p className="text-sm text-body line-clamp-1">{entry.description}</p>
                )}
              </div>
              <span className="text-xs text-muted shrink-0">
                {formatRelativeTime(entry.timestamp)}
              </span>
            </div>
          );
        })}
      </div>

      {recent.length === 0 && (
        <p className="text-sm text-muted text-center py-4">No activity yet</p>
      )}
    </div>
  );
}
