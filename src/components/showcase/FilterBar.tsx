'use client';

import { motion } from 'framer-motion';
import { CATEGORY_CONFIG, ProjectCategory } from '@/lib/types';

interface FilterBarProps {
  categories: ProjectCategory[];
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export default function FilterBar({ categories, activeFilter, onFilterChange }: FilterBarProps) {
  if (categories.length <= 1) return null;

  const allFilters = [
    { key: 'all', label: 'All', icon: '' },
    ...categories.map((cat) => ({
      key: cat,
      label: CATEGORY_CONFIG[cat].label,
      icon: CATEGORY_CONFIG[cat].icon,
    })),
  ];

  return (
    <div className="sticky top-0 z-40 bg-card/80 backdrop-blur-xl border-b border-edge-soft">
      <div className="max-w-6xl mx-auto px-6 py-3 flex justify-center gap-1.5 flex-wrap">
        {allFilters.map((f) => (
          <button
            key={f.key}
            onClick={() => onFilterChange(f.key)}
            className="relative px-4 py-1.5 text-sm font-medium rounded-full transition-colors z-10"
          >
            {activeFilter === f.key && (
              <motion.div
                layoutId="filter-pill"
                className="absolute inset-0 bg-showcase-accent rounded-full"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span
              className={`relative z-10 ${
                activeFilter === f.key ? 'text-white' : 'text-sub hover:text-heading'
              }`}
            >
              {f.icon ? `${f.icon} ${f.label}` : f.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
