'use client';

import { useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import StatsOverview from '@/components/dashboard/StatsOverview';
import RecentActivity from '@/components/dashboard/RecentActivity';
import BrainDumpInput from '@/components/brain-dump/BrainDumpInput';
import BrainDumpEntry from '@/components/brain-dump/BrainDumpEntry';
import ProjectCard from '@/components/projects/ProjectCard';
import PortfolioCard from '@/components/portfolio/PortfolioCard';
import Modal from '@/components/ui/Modal';
import SyncStatusBanner from '@/components/ui/SyncStatusBanner';
import ProjectForm from '@/components/projects/ProjectForm';
import { useStore } from '@/hooks/useStore';
import { useAutoSync } from '@/hooks/useAutoSync';
import { addBrainDump, updateBrainDump, deleteBrainDump, convertBrainDumpToProject } from '@/lib/store';
import { Project } from '@/lib/types';

export default function Dashboard() {
  const { state, isLoaded, updateState } = useStore();
  const { isSyncing, lastSyncResult, deepSync, dismissSyncResult } = useAutoSync(state, isLoaded, updateState);
  const [convertModal, setConvertModal] = useState<string | null>(null);

  if (!isLoaded || !state) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted text-sm">Loading Command Center...</p>
        </div>
      </div>
    );
  }

  const activeProjects = state.projects.filter(
    (p) => p.status === 'building' || p.status === 'planning'
  );
  const completedProjects = state.projects.filter((p) => p.status === 'completed');
  const rawDumps = state.brainDumps.filter((d) => d.status === 'raw' || d.status === 'kept');

  function handleBrainDump(content: string) {
    updateState((s) => addBrainDump(s, content));
  }

  function handleConvertToProject(dumpId: string) {
    setConvertModal(dumpId);
  }

  function handleConvertSubmit(projectData: Omit<Project, 'id' | 'updatedAt'> | Partial<Project>) {
    if (convertModal) {
      updateState((s) => convertBrainDumpToProject(s, convertModal, projectData as Partial<Project>));
      setConvertModal(null);
    }
  }

  function handleKeep(id: string) {
    updateState((s) => updateBrainDump(s, id, { status: 'kept' }));
  }

  function handleArchive(id: string) {
    updateState((s) => updateBrainDump(s, id, { status: 'archived' }));
  }

  function handleDeleteDump(id: string) {
    updateState((s) => deleteBrainDump(s, id));
  }

  const convertDump = convertModal ? state.brainDumps.find((d) => d.id === convertModal) : null;

  return (
    <div className="min-h-screen bg-page">
      <Sidebar />
      <div className="ml-64">
        <Header state={state} />

        <main className="px-8 py-6 max-w-7xl">
          {/* Page title */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-heading mb-1">
                Command Center
              </h1>
              <p className="text-sub">
                Your workshop, lab, and portfolio — all in one place.
              </p>
            </div>
            <button
              onClick={deepSync}
              disabled={isSyncing}
              className="px-4 py-2 border border-edge text-body text-sm font-medium rounded-lg hover:bg-hover-bg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {isSyncing ? 'Syncing...' : 'Sync Projects'}
            </button>
          </div>

          {lastSyncResult && (
            <SyncStatusBanner result={lastSyncResult} onDismiss={dismissSyncResult} />
          )}

          {/* Stats */}
          <div className="mb-8">
            <StatsOverview state={state} />
          </div>

          {/* Main grid: Brain Dump + Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
            {/* Brain Dump — takes more space */}
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-heading flex items-center gap-2">
                  <span className="text-xl">{'\u{1F4AD}'}</span>
                  Brain Dump
                </h2>
                <Link
                  href="/brain-dump"
                  className="text-xs text-muted hover:text-body transition-colors"
                >
                  View all &rarr;
                </Link>
              </div>

              <BrainDumpInput onSubmit={handleBrainDump} />

              <div className="mt-4 space-y-3">
                {rawDumps.slice(0, 4).map((entry) => (
                  <BrainDumpEntry
                    key={entry.id}
                    entry={entry}
                    onConvert={handleConvertToProject}
                    onKeep={handleKeep}
                    onArchive={handleArchive}
                    onDelete={handleDeleteDump}
                    compact
                  />
                ))}
                {rawDumps.length === 0 && (
                  <p className="text-sm text-muted text-center py-6">
                    No ideas yet. Drop your first spark above.
                  </p>
                )}
              </div>
            </div>

            {/* Activity log */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-heading flex items-center gap-2">
                  <span className="text-xl">{'\u{1F4E1}'}</span>
                  Activity
                </h2>
              </div>
              <RecentActivity state={state} />

              {/* Quick prompts preview */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-sub flex items-center gap-2">
                    <span>\u26A1</span> Prompt Vault
                  </h3>
                  <Link
                    href="/prompts"
                    className="text-xs text-muted hover:text-body transition-colors"
                  >
                    View all &rarr;
                  </Link>
                </div>
                <div className="bg-card border border-edge rounded-xl p-4 shadow-sm">
                  <div className="space-y-2">
                    {state.prompts.slice(0, 3).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center gap-2 text-sm text-body py-1"
                      >
                        <svg
                          className="w-3.5 h-3.5 text-amber-400 dark:text-amber-500 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 10V3L4 14h7v7l9-11h-7z"
                          />
                        </svg>
                        <span className="truncate">{p.title}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-muted mt-3 pt-2 border-t border-edge-soft">
                    {state.prompts.length} prompts saved
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Active Projects */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-heading flex items-center gap-2">
                <span className="text-xl">{'\u{1F527}'}</span>
                Active Projects
              </h2>
              <Link
                href="/projects"
                className="text-xs text-muted hover:text-body transition-colors"
              >
                View all &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {activeProjects.slice(0, 3).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
              {activeProjects.length === 0 && (
                <p className="text-sm text-muted col-span-3 text-center py-8">
                  No active projects. Convert a brain dump or create a new one!
                </p>
              )}
            </div>
          </div>

          {/* Portfolio Highlights */}
          {completedProjects.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-heading flex items-center gap-2">
                  <span className="text-xl">\u2728</span>
                  Portfolio Highlights
                </h2>
                <Link
                  href="/portfolio"
                  className="text-xs text-muted hover:text-body transition-colors"
                >
                  View showcase &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {completedProjects.slice(0, 2).map((project) => (
                  <PortfolioCard key={project.id} project={project} />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Convert Brain Dump to Project modal */}
      <Modal
        isOpen={!!convertModal}
        onClose={() => setConvertModal(null)}
        title="Convert to Project"
        size="lg"
      >
        {convertDump && (
          <div>
            <div className="bg-card-alt border border-edge rounded-lg p-3 mb-4">
              <p className="text-sm text-body">{convertDump.content}</p>
            </div>
            <ProjectForm
              initialData={{
                title: convertDump.content.slice(0, 80),
                summary: convertDump.content,
                tags: convertDump.tags,
              }}
              onSubmit={handleConvertSubmit}
              onCancel={() => setConvertModal(null)}
              mode="create"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
