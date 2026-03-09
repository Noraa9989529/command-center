'use client';

import { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import ToolCard from '@/components/toolbox/ToolCard';
import ToolForm from '@/components/toolbox/ToolForm';
import Modal from '@/components/ui/Modal';
import { useStore } from '@/hooks/useStore';
import { addTool, deleteTool } from '@/lib/store';
import { Tool } from '@/lib/types';

export default function ToolboxPage() {
  const { state, isLoaded, updateState } = useStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  if (!isLoaded || !state) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const tools = state.tools || [];
  let filtered = tools;

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.url.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }

  function handleCreate(toolData: Omit<Tool, 'id' | 'createdAt'>) {
    updateState((s) => addTool(s, toolData));
    setShowCreateModal(false);
  }

  function handleDelete(id: string) {
    if (confirm('Delete this tool?')) {
      updateState((s) => deleteTool(s, id));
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
                <svg className="w-6 h-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Toolbox
              </h1>
              <p className="text-sm text-sub mt-1">
                {tools.length} {tools.length === 1 ? 'bookmark' : 'bookmarks'} saved
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Tool
            </button>
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative max-w-sm">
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
                placeholder="Search tools..."
                className="w-full pl-10 pr-4 py-2 bg-input border border-edge rounded-lg text-sm text-heading placeholder-muted focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Tool cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onDelete={handleDelete} />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <svg className="w-12 h-12 text-faded mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <p className="text-muted text-sm">
                {searchQuery ? 'No tools match your search.' : 'No tools yet. Add your first bookmark!'}
              </p>
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Add New Tool"
      >
        <ToolForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </div>
  );
}
