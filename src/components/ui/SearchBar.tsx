'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SearchResult, useSearch } from '@/hooks/useSearch';
import { AppState } from '@/lib/types';

interface SearchBarProps {
  state: AppState | null;
}

export default function SearchBar({ state }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const results = useSearch(state, query);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut: Cmd/Ctrl+K
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function handleSelect(result: SearchResult) {
    setQuery('');
    setIsFocused(false);
    if (result.type === 'project') {
      router.push(`/projects/${result.id}`);
    } else if (result.type === 'prompt') {
      router.push('/prompts');
    } else if (result.type === 'tool') {
      router.push('/toolbox');
    } else {
      router.push('/brain-dump');
    }
  }

  const typeIcons: Record<string, string> = {
    project: '\u{1F4C1}',
    'brain-dump': '\u{1F4AD}',
    prompt: '\u26A1',
    tool: '\u{1F517}',
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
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
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          placeholder="Search everything... (\u2318K)"
          className="w-full pl-10 pr-4 py-2 bg-card-alt border border-edge rounded-lg text-sm text-heading placeholder-muted focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-500/20 transition-colors"
        />
      </div>

      {isFocused && results.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-card border border-edge rounded-lg shadow-lg overflow-hidden z-50">
          {results.map((r) => (
            <button
              key={`${r.type}-${r.id}`}
              onClick={() => handleSelect(r)}
              className="w-full px-4 py-3 text-left hover:bg-hover-bg transition-colors flex items-start gap-3 border-b border-edge-soft last:border-0"
            >
              <span className="text-lg mt-0.5">{typeIcons[r.type]}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-heading truncate">{r.title}</div>
                <div className="text-xs text-sub truncate">{r.preview}</div>
              </div>
              <span className="text-xs text-muted mt-1 shrink-0">{r.matchField}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
