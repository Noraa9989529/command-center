'use client';

import Link from 'next/link';
import SearchBar from '@/components/ui/SearchBar';
import { AppState } from '@/lib/types';

interface HeaderProps {
  state: AppState | null;
}

export default function Header({ state }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-xl border-b border-edge">
      <div className="flex items-center justify-between px-8 py-3">
        <div className="flex-1" />
        <SearchBar state={state} />
        <div className="flex-1 flex justify-end">
          <div className="flex items-center gap-4">
            <Link
              href="/showcase"
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              Showcase
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs text-muted">Local</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
