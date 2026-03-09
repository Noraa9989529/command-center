'use client';

import { Tool } from '@/lib/types';

interface ToolCardProps {
  tool: Tool;
  onDelete: (id: string) => void;
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export default function ToolCard({ tool, onDelete }: ToolCardProps) {
  const domain = getDomain(tool.url);

  return (
    <div className="bg-card border border-edge rounded-xl p-5 hover:border-faded transition-colors group shadow-sm">
      <div className="flex items-start gap-3">
        {/* Favicon */}
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
          alt=""
          width={32}
          height={32}
          className="rounded shrink-0 mt-0.5"
        />
        <div className="min-w-0 flex-1">
          {/* Name as link */}
          <a
            href={tool.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-heading hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate block"
          >
            {tool.name}
          </a>
          {/* Domain */}
          <span className="text-xs text-muted">{domain}</span>
        </div>
        {/* Delete button */}
        <button
          onClick={() => onDelete(tool.id)}
          className="p-1 text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded transition-colors opacity-0 group-hover:opacity-100 shrink-0"
          title="Delete"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
      {/* Description */}
      {tool.description && (
        <p className="text-xs text-sub mt-2 line-clamp-2">{tool.description}</p>
      )}
    </div>
  );
}
