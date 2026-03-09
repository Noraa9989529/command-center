'use client';

import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import PromptCard from '@/components/prompts/PromptCard';
import PromptForm from '@/components/prompts/PromptForm';
import Modal from '@/components/ui/Modal';
import { useStore } from '@/hooks/useStore';
import { addPrompt, deletePrompt } from '@/lib/store';
import { Prompt } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function PromptsPage() {
  const { state, isLoaded, updateState } = useStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTool, setSelectedTool] = useState<string>('all');

  if (!isLoaded || !state) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  let filtered = state.prompts;

  if (selectedTool !== 'all') {
    filtered = filtered.filter((p) => p.aiTool === selectedTool);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  const aiTools = [...new Set(state.prompts.map((p) => p.aiTool))];

  function handleCreate(promptData: Omit<Prompt, 'id' | 'createdAt'>) {
    updateState((s) => addPrompt(s, promptData));
    setShowCreateModal(false);
  }

  function handleDelete(id: string) {
    if (confirm('Delete this prompt?')) {
      updateState((s) => deletePrompt(s, id));
    }
  }

  return (
    <div className="min-h-screen bg-page">
      <Sidebar />
      <div className="ml-64">
        <Header state={state} />

        <main className="px-8 py-6 max-w-5xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-heading flex items-center gap-2">
                <span>\u26A1</span> Prompt Vault
              </h1>
              <p className="text-sm text-sub mt-1">
                {state.prompts.length} prompts saved
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Prompt
            </button>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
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
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search prompts..."
                className="w-full pl-10 pr-4 py-2 bg-input border border-edge rounded-lg text-sm text-heading placeholder-muted focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-500/20"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedTool('all')}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors',
                  selectedTool === 'all'
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-400'
                    : 'border-edge text-sub hover:text-body'
                )}
              >
                All
              </button>
              {aiTools.map((tool) => (
                <button
                  key={tool}
                  onClick={() => setSelectedTool(tool)}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors',
                    selectedTool === tool
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-400'
                      : 'border-edge text-sub hover:text-body'
                  )}
                >
                  {tool}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt cards */}
          <div className="space-y-4">
            {filtered.map((prompt) => {
              const project = prompt.projectId
                ? state.projects.find((p) => p.id === prompt.projectId)
                : undefined;
              return (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  project={project}
                  onDelete={handleDelete}
                />
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-muted text-sm">No prompts match your search.</p>
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Prompt"
        size="lg"
      >
        <PromptForm
          projects={state.projects}
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </div>
  );
}
