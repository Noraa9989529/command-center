'use client';

import { useState } from 'react';
import { Tool } from '@/lib/types';

interface ToolFormProps {
  onSubmit: (tool: Omit<Tool, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

export default function ToolForm({ onSubmit, onCancel }: ToolFormProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;

    onSubmit({
      name: name.trim(),
      url: url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`,
      description: description.trim(),
    });
  }

  const inputClass =
    'w-full bg-input border border-edge rounded-lg px-3 py-2 text-sm text-heading placeholder-muted focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-500/20 transition-colors';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-body mb-1">Name *</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. GitHub"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-body mb-1">URL *</label>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://github.com"
          className={inputClass}
          required
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-body mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What is this tool used for?"
          rows={3}
          className={inputClass + ' resize-none'}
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
          className="px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Add Tool
        </button>
      </div>
    </form>
  );
}
