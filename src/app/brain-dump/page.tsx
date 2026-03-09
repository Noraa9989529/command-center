'use client';

import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import BrainDumpInput from '@/components/brain-dump/BrainDumpInput';
import BrainDumpEntry from '@/components/brain-dump/BrainDumpEntry';
import Modal from '@/components/ui/Modal';
import ProjectForm from '@/components/projects/ProjectForm';
import { useStore } from '@/hooks/useStore';
import {
  addBrainDump,
  updateBrainDump,
  deleteBrainDump,
  convertBrainDumpToProject,
} from '@/lib/store';
import { BrainDumpStatus, Project } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function BrainDumpPage() {
  const { state, isLoaded, updateState } = useStore();
  const [filterStatus, setFilterStatus] = useState<BrainDumpStatus | 'all'>('all');
  const [convertModal, setConvertModal] = useState<string | null>(null);

  if (!isLoaded || !state) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  let filtered = state.brainDumps;
  if (filterStatus !== 'all') {
    filtered = filtered.filter((d) => d.status === filterStatus);
  }

  function handleBrainDump(content: string) {
    updateState((s) => addBrainDump(s, content));
  }

  function handleConvert(id: string) {
    setConvertModal(id);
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

  function handleDelete(id: string) {
    updateState((s) => deleteBrainDump(s, id));
  }

  const statusCounts = {
    all: state.brainDumps.length,
    raw: state.brainDumps.filter((d) => d.status === 'raw').length,
    kept: state.brainDumps.filter((d) => d.status === 'kept').length,
    converted: state.brainDumps.filter((d) => d.status === 'converted').length,
    archived: state.brainDumps.filter((d) => d.status === 'archived').length,
  };

  const convertDump = convertModal ? state.brainDumps.find((d) => d.id === convertModal) : null;

  return (
    <div className="min-h-screen bg-page">
      <Sidebar />
      <div className="ml-64">
        <Header state={state} />

        <main className="px-8 py-6 max-w-4xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-heading flex items-center gap-2">
              <span>{'\u{1F4AD}'}</span> Brain Dump
            </h1>
            <p className="text-sm text-sub mt-1">
              Capture ideas fast. Sort them later. Convert the best ones to projects.
            </p>
          </div>

          {/* Input */}
          <div className="mb-8">
            <BrainDumpInput onSubmit={handleBrainDump} />
          </div>

          {/* Filters */}
          <div className="flex gap-2 mb-6">
            {(
              [
                ['all', 'All'],
                ['raw', 'Raw'],
                ['kept', 'Kept'],
                ['converted', 'Converted'],
                ['archived', 'Archived'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilterStatus(key)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors',
                  filterStatus === key
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-400'
                    : 'border-edge text-sub hover:text-body'
                )}
              >
                {label} ({statusCounts[key]})
              </button>
            ))}
          </div>

          {/* Entries */}
          <div className="space-y-3">
            {filtered.map((entry) => (
              <BrainDumpEntry
                key={entry.id}
                entry={entry}
                onConvert={handleConvert}
                onKeep={handleKeep}
                onArchive={handleArchive}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="text-3xl mb-3">{'\u{1F9E0}'}</div>
              <p className="text-muted text-sm">
                {filterStatus === 'all'
                  ? 'No ideas yet. Start dumping your thoughts above!'
                  : `No ${filterStatus} ideas.`}
              </p>
            </div>
          )}
        </main>
      </div>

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
