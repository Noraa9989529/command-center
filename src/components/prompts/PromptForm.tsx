'use client';

import { useState } from 'react';
import { Prompt, Project } from '@/lib/types';

interface PromptFormProps {
  projects: Project[];
  initialData?: Partial<Prompt>;
  onSubmit: (prompt: Omit<Prompt, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export default function PromptForm({ projects, initialData, onSubmit, onCancel }: PromptFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [projectId, setProjectId] = useState(initialData?.projectId || '');
  const [aiTool, setAiTool] = useState(initialData?.aiTool || 'Claude');
  const [resultNotes, setResultNotes] = useState(initialData?.resultNotes || '');
  const [tagsStr, setTagsStr] = useState(initialData?.tags?.join(', ') || '');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onSubmit({
      title: title.trim(),
      content: content.trim(),
      projectId: projectId || undefined,
      aiTool,
      resultNotes: resultNotes.trim(),
      tags: tagsStr
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
  }

  const inputClass =
    'w-full bg-input border border-edge rounded-lg px-3 py-2 text-sm text-heading placeholder-muted focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-500/20 transition-colors';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-body mb-1">Title *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What is this prompt for?"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-body mb-1">Prompt Text *</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste or write your prompt here..."
          rows={6}
          className={inputClass + ' resize-none font-mono text-xs'}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-body mb-1">AI Tool</label>
          <select value={aiTool} onChange={(e) => setAiTool(e.target.value)} className={inputClass}>
            <option value="Claude">Claude</option>
            <option value="ChatGPT">ChatGPT</option>
            <option value="Gemini">Gemini</option>
            <option value="Copilot">Copilot</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-body mb-1">Linked Project</label>
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={inputClass}>
            <option value="">None</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-body mb-1">Result Notes</label>
        <textarea
          value={resultNotes}
          onChange={(e) => setResultNotes(e.target.value)}
          placeholder="How well did this prompt work? Any modifications needed?"
          rows={2}
          className={inputClass + ' resize-none'}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-body mb-1">Tags (comma separated)</label>
        <input
          type="text"
          value={tagsStr}
          onChange={(e) => setTagsStr(e.target.value)}
          placeholder="e.g. code-generation, debugging, system-prompt"
          className={inputClass}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-edge">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm text-sub hover:text-body transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors"
        >
          Save Prompt
        </button>
      </div>
    </form>
  );
}
