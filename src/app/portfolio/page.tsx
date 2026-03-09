'use client';

import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import PortfolioCard from '@/components/portfolio/PortfolioCard';
import { useStore } from '@/hooks/useStore';
import { ProjectCategory, CATEGORY_CONFIG } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function PortfolioPage() {
  const { state, isLoaded } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory | 'all'>('all');

  if (!isLoaded || !state) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  let completed = state.projects.filter((p) => p.status === 'completed');

  if (selectedCategory !== 'all') {
    completed = completed.filter((p) => p.category === selectedCategory);
  }

  // Get categories that have completed projects
  const categoriesWithProjects = [
    ...new Set(
      state.projects.filter((p) => p.status === 'completed').map((p) => p.category)
    ),
  ];

  return (
    <div className="min-h-screen bg-page">
      <Sidebar />
      <div className="ml-64">
        <Header state={state} />

        <main className="px-8 py-6 max-w-7xl">
          {/* Hero header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-heading mb-2">
              Build Portfolio
            </h1>
            <p className="text-sub max-w-lg mx-auto">
              Finished projects, polished and presented. Every one of these went
              from idea to reality.
            </p>
          </div>

          {/* Stats bar */}
          <div className="flex items-center justify-center gap-8 mb-8 py-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-heading">{completed.length}</div>
              <div className="text-xs text-sub">Completed Builds</div>
            </div>
            <div className="w-px h-8 bg-edge" />
            <div className="text-center">
              <div className="text-2xl font-bold text-heading">{categoriesWithProjects.length}</div>
              <div className="text-xs text-sub">Categories</div>
            </div>
            <div className="w-px h-8 bg-edge" />
            <div className="text-center">
              <div className="text-2xl font-bold text-heading">
                {completed.reduce((sum, p) => sum + p.techStack.length, 0)}
              </div>
              <div className="text-xs text-sub">Technologies Used</div>
            </div>
          </div>

          {/* Category filter */}
          {categoriesWithProjects.length > 1 && (
            <div className="flex justify-center gap-2 mb-8">
              <button
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  'px-4 py-2 text-sm font-medium rounded-lg border transition-colors',
                  selectedCategory === 'all'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-400'
                    : 'border-edge text-sub hover:text-body'
                )}
              >
                All
              </button>
              {categoriesWithProjects.map((cat) => {
                const conf = CATEGORY_CONFIG[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      'px-4 py-2 text-sm font-medium rounded-lg border transition-colors',
                      selectedCategory === cat
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-400'
                        : 'border-edge text-sub hover:text-body'
                    )}
                  >
                    {conf.icon} {conf.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Portfolio grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {completed.map((project) => (
              <PortfolioCard key={project.id} project={project} />
            ))}
          </div>

          {completed.length === 0 && (
            <div className="text-center py-20">
              <div className="text-4xl mb-4">{'\u{1F3D7}\uFE0F'}</div>
              <h3 className="text-lg font-semibold text-heading mb-2">No completed projects yet</h3>
              <p className="text-sm text-sub">
                Keep building! When you mark a project as completed, it shows up here.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
