'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, DetectedProject, SyncedProjectData } from '@/lib/types';
import { autoAddNewProjects, syncProjectData, deduplicateProjects, SyncChange } from '@/lib/store';

export interface ProjectSyncResult {
  projectTitle: string;
  changes: SyncChange[];
}

export interface SyncResult {
  added: string[];
  updated: ProjectSyncResult[];
}

export function useAutoSync(
  state: AppState | null,
  isLoaded: boolean,
  updateState: (updater: (prev: AppState) => AppState) => void
) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<SyncResult | null>(null);
  const hasAutoSynced = useRef(false);

  // Lightweight scan on mount — auto-add new folders
  useEffect(() => {
    if (!isLoaded || hasAutoSynced.current) return;
    hasAutoSynced.current = true;

    // Clean up any existing duplicates first
    updateState((prev) => deduplicateProjects(prev));

    (async () => {
      try {
        const res = await fetch('/api/scan-projects');
        if (!res.ok) return;
        const detected: DetectedProject[] = await res.json();
        if (detected.length === 0) return;

        updateState((prev) => {
          const { state: newState, added } = autoAddNewProjects(prev, detected);
          if (added.length > 0) {
            setLastSyncResult({ added, updated: [] });
          }
          return newState;
        });
      } catch {
        // Silent fail for auto-sync
      }
    })();
  }, [isLoaded, updateState]);

  // Deep sync — reads git, README, package.json for each project with a folderPath
  const deepSync = useCallback(async () => {
    if (!state || isSyncing) return;
    setIsSyncing(true);

    try {
      // First, run lightweight scan to catch new folders
      let added: string[] = [];
      try {
        const scanRes = await fetch('/api/scan-projects');
        if (scanRes.ok) {
          const detected: DetectedProject[] = await scanRes.json();
          updateState((prev) => {
            const result = autoAddNewProjects(prev, detected);
            added = result.added;
            return result.state;
          });
        }
      } catch {
        // continue with deep sync even if scan fails
      }

      // Then deep-sync each project that has a folderPath
      const updated: ProjectSyncResult[] = [];

      // We need to get the current state after auto-add
      // Use a promise-based approach to get latest state
      const projectsToSync = await new Promise<Array<{ id: string; title: string; folderPath: string }>>((resolve) => {
        updateState((prev) => {
          const toSync = prev.projects
            .filter((p) => p.folderPath)
            .map((p) => ({ id: p.id, title: p.title, folderPath: p.folderPath! }));
          resolve(toSync);
          return prev; // no mutation
        });
      });

      for (const project of projectsToSync) {
        try {
          const res = await fetch('/api/sync-project', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ folderPath: project.folderPath }),
          });

          if (!res.ok) continue;
          const synced: SyncedProjectData = await res.json();

          updateState((prev) => {
            const { state: newState, changes } = syncProjectData(prev, project.id, synced);
            if (changes.length > 0) {
              updated.push({ projectTitle: project.title, changes });
            }
            return newState;
          });
        } catch {
          // Skip failed projects
        }
      }

      setLastSyncResult({ added, updated });
    } finally {
      setIsSyncing(false);
    }
  }, [state, isSyncing, updateState]);

  const dismissSyncResult = useCallback(() => {
    setLastSyncResult(null);
  }, []);

  return { isSyncing, lastSyncResult, deepSync, dismissSyncResult };
}
