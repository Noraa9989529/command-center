'use client';

import { SyncResult } from '@/hooks/useAutoSync';

interface SyncStatusBannerProps {
  result: SyncResult;
  onDismiss: () => void;
}

export default function SyncStatusBanner({ result, onDismiss }: SyncStatusBannerProps) {
  const { added, updated } = result;
  const hasChanges = added.length > 0 || updated.length > 0;

  if (!hasChanges) return null;

  return (
    <div className="mb-6 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-4 h-4 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
              Sync complete
              {added.length > 0 && ` \u00b7 ${added.length} project${added.length !== 1 ? 's' : ''} added`}
              {updated.length > 0 && ` \u00b7 ${updated.length} project${updated.length !== 1 ? 's' : ''} updated`}
            </span>
          </div>

          {added.length > 0 && (
            <div className="mb-2">
              <p className="text-xs text-body mb-1">New projects:</p>
              <div className="flex flex-wrap gap-1.5">
                {added.map((name) => (
                  <span key={name} className="text-xs bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                    {name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {updated.length > 0 && (
            <div>
              <p className="text-xs text-body mb-1">Updated fields:</p>
              <div className="space-y-1">
                {updated.map((u) => (
                  <div key={u.projectTitle} className="text-xs text-body">
                    <span className="font-medium">{u.projectTitle}:</span>{' '}
                    <span className="text-sub">
                      {u.changes.map((c) => c.field).join(', ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onDismiss}
          className="p-1 text-muted hover:text-body transition-colors rounded-lg hover:bg-hover-bg shrink-0"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
