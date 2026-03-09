'use client';

import { BrainDumpEntry as BrainDumpEntryType } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface BrainDumpEntryProps {
  entry: BrainDumpEntryType;
  onConvert: (id: string) => void;
  onKeep: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  compact?: boolean;
}

const statusColors = {
  raw: 'amber',
  kept: 'blue',
  converted: 'emerald',
  archived: 'gray',
} as const;

export default function BrainDumpEntry({
  entry,
  onConvert,
  onKeep,
  onArchive,
  onDelete,
  compact = false,
}: BrainDumpEntryProps) {
  return (
    <div className="group bg-card border border-edge rounded-lg p-4 hover:border-faded transition-colors shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className={`text-body flex-1 ${compact ? 'text-sm line-clamp-2' : 'text-sm'}`}>
          {entry.content}
        </p>
        <Badge variant={statusColors[entry.status]} size="sm">
          {entry.status}
        </Badge>
      </div>

      {entry.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {entry.tags.map((tag) => (
            <span key={tag} className="text-xs text-muted">#{tag}</span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-3 pt-2 border-t border-edge-soft">
        <span className="text-xs text-muted">{formatRelativeTime(entry.createdAt)}</span>

        {entry.status !== 'converted' && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {entry.status === 'raw' && (
              <>
                <button
                  onClick={() => onConvert(entry.id)}
                  className="px-2 py-1 text-xs text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded transition-colors"
                >
                  &rarr; Project
                </button>
                <button
                  onClick={() => onKeep(entry.id)}
                  className="px-2 py-1 text-xs text-sub hover:bg-hover-bg rounded transition-colors"
                >
                  Keep
                </button>
              </>
            )}
            <button
              onClick={() => onArchive(entry.id)}
              className="px-2 py-1 text-xs text-muted hover:bg-hover-bg rounded transition-colors"
            >
              Archive
            </button>
            <button
              onClick={() => onDelete(entry.id)}
              className="px-2 py-1 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors"
            >
              Delete
            </button>
          </div>
        )}

        {entry.status === 'converted' && (
          <span className="text-xs text-emerald-600 dark:text-emerald-400">Converted to project</span>
        )}
      </div>
    </div>
  );
}
