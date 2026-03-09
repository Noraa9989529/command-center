'use client';

import { ProjectStatus, ProjectCategory, STATUS_CONFIG, CATEGORY_CONFIG } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ProjectFiltersProps {
  selectedStatus: ProjectStatus | 'all';
  selectedCategory: ProjectCategory | 'all';
  onStatusChange: (status: ProjectStatus | 'all') => void;
  onCategoryChange: (category: ProjectCategory | 'all') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export default function ProjectFilters({
  selectedStatus,
  selectedCategory,
  onStatusChange,
  onCategoryChange,
  searchQuery,
  onSearchChange,
}: ProjectFiltersProps) {
  const statuses: (ProjectStatus | 'all')[] = [
    'all',
    'idea',
    'planning',
    'building',
    'paused',
    'completed',
    'archived',
  ];

  const categories: (ProjectCategory | 'all')[] = [
    'all',
    ...Object.keys(CATEGORY_CONFIG) as ProjectCategory[],
  ];

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter projects..."
          className="w-full pl-10 pr-4 py-2 bg-input border border-edge rounded-lg text-sm text-heading placeholder-muted focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-500/20 transition-colors"
        />
      </div>

      {/* Status filters */}
      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => onStatusChange(s)}
            className={cn(
              'px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors',
              selectedStatus === s
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-400'
                : 'bg-card border-edge text-sub hover:text-body hover:border-faded'
            )}
          >
            {s === 'all' ? 'All' : STATUS_CONFIG[s].label}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <select
        value={selectedCategory}
        onChange={(e) => onCategoryChange(e.target.value as ProjectCategory | 'all')}
        className="bg-input border border-edge rounded-lg px-3 py-2 text-sm text-body focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-500/20"
      >
        <option value="all">All Categories</option>
        {(Object.entries(CATEGORY_CONFIG) as [ProjectCategory, { label: string; icon: string }][]).map(
          ([key, conf]) => (
            <option key={key} value={key}>
              {conf.icon} {conf.label}
            </option>
          )
        )}
      </select>
    </div>
  );
}
