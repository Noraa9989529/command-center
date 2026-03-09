'use client';

import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import ProjectCard from '@/components/projects/ProjectCard';
import ProjectFilters from '@/components/projects/ProjectFilters';
import ProjectForm from '@/components/projects/ProjectForm';
import Modal from '@/components/ui/Modal';
import SyncStatusBanner from '@/components/ui/SyncStatusBanner';
import { useStore } from '@/hooks/useStore';
import { useAutoSync } from '@/hooks/useAutoSync';
import { addProject } from '@/lib/store';
import { Project, ProjectStatus, ProjectCategory, DetectedProject } from '@/lib/types';
import DetectedProjectsModal from '@/components/projects/DetectedProjectsModal';

export default function ProjectsPage() {
  const { state, isLoaded, updateState } = useStore();
  const { isSyncing, lastSyncResult, deepSync, dismissSyncResult } = useAutoSync(state, isLoaded, updateState);
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showScanModal, setShowScanModal] = useState(false);
  const [scanResults, setScanResults] = useState<DetectedProject[]>([]);
  const [scanLoading, setScanLoading] = useState(false);

  if (!isLoaded || !state) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  let filtered = state.projects;

  if (statusFilter !== 'all') {
    filtered = filtered.filter((p) => p.status === statusFilter);
  }
  if (categoryFilter !== 'all') {
    filtered = filtered.filter((p) => p.category === categoryFilter);
  }
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  // Sort: building first, then planning, then by updated date
  const statusOrder: Record<string, number> = {
    building: 0,
    planning: 1,
    idea: 2,
    paused: 3,
    completed: 4,
    archived: 5,
  };
  filtered.sort((a, b) => {
    const statusDiff = (statusOrder[a.status] ?? 99) - (statusOrder[b.status] ?? 99);
    if (statusDiff !== 0) return statusDiff;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  function handleCreate(projectData: Omit<Project, 'id' | 'updatedAt'> | Partial<Project>) {
    updateState((s) => addProject(s, projectData as Omit<Project, 'id' | 'updatedAt'>));
    setShowCreateModal(false);
  }

  async function handleScan() {
    setShowScanModal(true);
    setScanLoading(true);
    try {
      const res = await fetch('/api/scan-projects');
      const detected: DetectedProject[] = await res.json();
      const trackedPaths = new Set(state!.projects.map((p) => p.folderPath).filter(Boolean));
      setScanResults(detected.filter((d) => !trackedPaths.has(d.folderPath)));
    } catch {
      setScanResults([]);
    } finally {
      setScanLoading(false);
    }
  }

  function handleAddDetected(detected: DetectedProject) {
    updateState((s) =>
      addProject(s, {
        title: detected.suggestedTitle,
        summary: detected.suggestedSummary,
        status: 'idea',
        category: detected.suggestedCategory,
        tags: [],
        startedAt: new Date().toISOString(),
        difficulty: 'intermediate',
        notes: '',
        tasks: [],
        links: [],
        images: [],
        promptIds: [],
        techStack: detected.suggestedTechStack,
        hardware: [],
        credentials: [],
        showcased: false,
        keyFeatures: [],
        percentComplete: 0,
        folderPath: detected.folderPath,
      })
    );
    setScanResults((prev) => prev.filter((p) => p.folderPath !== detected.folderPath));
  }

  function handleAddAll() {
    scanResults.forEach(handleAddDetected);
  }

  return (
    <div className="min-h-screen bg-page">
      <Sidebar />
      <div className="ml-64">
        <Header state={state} />

        <main className="px-8 py-6 max-w-7xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-heading">Projects</h1>
              <p className="text-sm text-sub mt-1">
                {state.projects.length} projects &middot; {filtered.length} shown
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={deepSync}
                disabled={isSyncing}
                className="px-4 py-2 border border-edge text-body text-sm font-medium rounded-lg hover:bg-hover-bg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {isSyncing ? 'Syncing...' : 'Sync'}
              </button>
              <button
                onClick={handleScan}
                className="px-4 py-2 border border-edge text-body text-sm font-medium rounded-lg hover:bg-hover-bg transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Scan for Projects
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Project
              </button>
            </div>
          </div>

          {lastSyncResult && (
            <SyncStatusBanner result={lastSyncResult} onDismiss={dismissSyncResult} />
          )}

          <div className="mb-6">
            <ProjectFilters
              selectedStatus={statusFilter}
              selectedCategory={categoryFilter}
              onStatusChange={setStatusFilter}
              onCategoryChange={setCategoryFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted text-sm">No projects match your filters.</p>
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Project"
        size="lg"
      >
        <ProjectForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
          mode="create"
        />
      </Modal>

      <DetectedProjectsModal
        isOpen={showScanModal}
        onClose={() => setShowScanModal(false)}
        projects={scanResults}
        loading={scanLoading}
        onAdd={handleAddDetected}
        onAddAll={handleAddAll}
      />
    </div>
  );
}
