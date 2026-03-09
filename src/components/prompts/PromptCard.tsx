'use client';

import { Prompt, Project } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface PromptCardProps {
  prompt: Prompt;
  project?: Project;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const aiToolColors: Record<string, 'purple' | 'blue' | 'cyan' | 'emerald'> = {
  Claude: 'purple',
  ChatGPT: 'emerald',
  Gemini: 'blue',
  Copilot: 'cyan',
};

export default function PromptCard({ prompt, project, onEdit, onDelete }: PromptCardProps) {
  return (
    <div className="bg-card border border-edge rounded-xl p-5 hover:border-faded transition-colors group shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <svg className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <h3 className="font-semibold text-heading truncate">{prompt.title}</h3>
        </div>
        <Badge variant={aiToolColors[prompt.aiTool] || 'gray'}>{prompt.aiTool}</Badge>
      </div>

      {/* Prompt content preview */}
      <div className="bg-card-alt border border-edge-soft rounded-lg p-3 mb-3">
        <p className="text-xs text-body font-mono line-clamp-4">{prompt.content}</p>
      </div>

      {/* Result notes */}
      {prompt.resultNotes && (
        <div className="mb-3">
          <span className="text-xs font-medium text-muted block mb-1">Result Notes</span>
          <p className="text-xs text-body line-clamp-2">{prompt.resultNotes}</p>
        </div>
      )}

      {/* Tags */}
      {prompt.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {prompt.tags.map((tag) => (
            <span key={tag} className="text-xs text-sub bg-card-alt dark:bg-slate-700 px-2 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-edge-soft">
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">{formatRelativeTime(prompt.createdAt)}</span>
          {project && (
            <span className="text-xs text-indigo-500 dark:text-indigo-400">
              {'\u{1F4C1}'} {project.title}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <button
              onClick={() => onEdit(prompt.id)}
              className="px-2 py-1 text-xs text-sub hover:bg-hover-bg rounded transition-colors"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(prompt.id)}
              className="px-2 py-1 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
