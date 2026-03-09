'use client';

import { useState, useEffect, useCallback } from 'react';
import { AppState } from '@/lib/types';
import { loadState, saveState } from '@/lib/store';

// Central state hook — all data flows through here
export function useStore() {
  const [state, setState] = useState<AppState | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    setIsLoaded(true);
  }, []);

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  return { state, isLoaded, updateState };
}
