'use client';

import { useMemo } from 'react';
import { AppState } from '@/lib/types';

export interface SearchResult {
  type: 'project' | 'brain-dump' | 'prompt' | 'tool';
  id: string;
  title: string;
  preview: string;
  matchField: string;
}

export function useSearch(state: AppState | null, query: string): SearchResult[] {
  return useMemo(() => {
    if (!state || !query || query.length < 2) return [];
    const q = query.toLowerCase();
    const results: SearchResult[] = [];

    // Search projects
    for (const p of state.projects) {
      if (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.notes.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      ) {
        const matchField = p.title.toLowerCase().includes(q)
          ? 'title'
          : p.tags.some((t) => t.toLowerCase().includes(q))
          ? 'tags'
          : p.techStack.some((t) => t.toLowerCase().includes(q))
          ? 'tech stack'
          : 'content';
        results.push({
          type: 'project',
          id: p.id,
          title: p.title,
          preview: p.summary.slice(0, 100),
          matchField,
        });
      }
    }

    // Search brain dumps
    for (const d of state.brainDumps) {
      if (
        d.content.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        results.push({
          type: 'brain-dump',
          id: d.id,
          title: d.content.slice(0, 60),
          preview: d.content.slice(0, 100),
          matchField: 'content',
        });
      }
    }

    // Search prompts
    for (const p of state.prompts) {
      if (
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        results.push({
          type: 'prompt',
          id: p.id,
          title: p.title,
          preview: p.content.slice(0, 100),
          matchField: p.title.toLowerCase().includes(q) ? 'title' : 'content',
        });
      }
    }

    // Search tools
    for (const t of state.tools || []) {
      if (
        t.name.toLowerCase().includes(q) ||
        t.url.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'tool',
          id: t.id,
          title: t.name,
          preview: t.description || t.url,
          matchField: t.name.toLowerCase().includes(q) ? 'name' : 'url',
        });
      }
    }

    return results.slice(0, 20);
  }, [state, query]);
}
