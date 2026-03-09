// ============================================================
// LocalStorage persistence layer
// Abstracted so it can be swapped for a DB/API later.
// All mutations go through this module.
// ============================================================

import { AppState, BrainDumpEntry, Project, Prompt, Tool, ActivityLogEntry, DetectedProject, SyncedProjectData } from './types';
import { generateId } from './utils';
import { getSeedData } from './seed-data';

const STORAGE_KEY = 'command-center-state';

function getDefaultState(): AppState {
  return getSeedData();
}

// ---- Raw read/write ----

export function loadState(): AppState {
  if (typeof window === 'undefined') return getDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getDefaultState();
      saveState(seed);
      return seed;
    }
    return JSON.parse(raw) as AppState;
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---- Activity Log helpers ----

function addActivity(
  state: AppState,
  entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>
): AppState {
  const logEntry: ActivityLogEntry = {
    ...entry,
    id: generateId(),
    timestamp: new Date().toISOString(),
  };
  return { ...state, activityLog: [logEntry, ...state.activityLog].slice(0, 100) };
}

// ---- Brain Dump ----

export function addBrainDump(state: AppState, content: string): AppState {
  const entry: BrainDumpEntry = {
    id: generateId(),
    content,
    createdAt: new Date().toISOString(),
    status: 'raw',
    tags: [],
  };
  const newState = {
    ...state,
    brainDumps: [entry, ...state.brainDumps],
  };
  return addActivity(newState, {
    type: 'brain_dump',
    description: `Brain dump: "${content.slice(0, 60)}${content.length > 60 ? '...' : ''}"`,
  });
}

export function updateBrainDump(
  state: AppState,
  id: string,
  updates: Partial<BrainDumpEntry>
): AppState {
  return {
    ...state,
    brainDumps: state.brainDumps.map((d) => (d.id === id ? { ...d, ...updates } : d)),
  };
}

export function deleteBrainDump(state: AppState, id: string): AppState {
  return {
    ...state,
    brainDumps: state.brainDumps.filter((d) => d.id !== id),
  };
}

export function convertBrainDumpToProject(
  state: AppState,
  dumpId: string,
  projectData: Partial<Project>
): AppState {
  const dump = state.brainDumps.find((d) => d.id === dumpId);
  if (!dump) return state;

  const project: Project = {
    id: generateId(),
    title: projectData.title || dump.content.slice(0, 80),
    summary: projectData.summary || dump.content,
    status: 'idea',
    category: projectData.category || 'other',
    tags: projectData.tags || dump.tags || [],
    startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    difficulty: projectData.difficulty || 'intermediate',
    notes: '',
    tasks: [],
    links: [],
    images: [],
    promptIds: [],
    techStack: [],
    hardware: [],
    credentials: [],
    showcased: false,
    keyFeatures: [],
    percentComplete: 0,
    ...projectData,
  };

  let newState: AppState = {
    ...state,
    brainDumps: state.brainDumps.map((d) =>
      d.id === dumpId ? { ...d, status: 'converted' as const, convertedToProjectId: project.id } : d
    ),
    projects: [project, ...state.projects],
  };

  return addActivity(newState, {
    projectId: project.id,
    type: 'created',
    description: `Created project "${project.title}" from brain dump`,
  });
}

// ---- Projects ----

export function addProject(state: AppState, project: Omit<Project, 'id' | 'updatedAt'>): AppState {
  const newProject: Project = {
    ...project,
    id: generateId(),
    updatedAt: new Date().toISOString(),
  };
  let newState = {
    ...state,
    projects: [newProject, ...state.projects],
  };
  return addActivity(newState, {
    projectId: newProject.id,
    type: 'created',
    description: `Created project "${newProject.title}"`,
  });
}

export function updateProject(
  state: AppState,
  id: string,
  updates: Partial<Project>
): AppState {
  const oldProject = state.projects.find((p) => p.id === id);
  let newState = {
    ...state,
    projects: state.projects.map((p) =>
      p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
    ),
  };

  if (oldProject && updates.status && updates.status !== oldProject.status) {
    newState = addActivity(newState, {
      projectId: id,
      type: updates.status === 'completed' ? 'completed' : 'status_change',
      description:
        updates.status === 'completed'
          ? `Completed project "${oldProject.title}"`
          : `Changed "${oldProject.title}" status to ${updates.status}`,
    });
    if (updates.status === 'completed') {
      newState = {
        ...newState,
        projects: newState.projects.map((p) =>
          p.id === id ? { ...p, completedAt: new Date().toISOString() } : p
        ),
      };
    }
  } else if (oldProject) {
    newState = addActivity(newState, {
      projectId: id,
      type: 'updated',
      description: `Updated project "${oldProject.title}"`,
    });
  }

  return newState;
}

export function deleteProject(state: AppState, id: string): AppState {
  return {
    ...state,
    projects: state.projects.filter((p) => p.id !== id),
  };
}

// ---- Prompts ----

export function addPrompt(state: AppState, prompt: Omit<Prompt, 'id' | 'createdAt'>): AppState {
  const newPrompt: Prompt = {
    ...prompt,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  let newState = {
    ...state,
    prompts: [newPrompt, ...state.prompts],
  };

  // Link prompt to project if applicable
  if (newPrompt.projectId) {
    newState = {
      ...newState,
      projects: newState.projects.map((p) =>
        p.id === newPrompt.projectId
          ? { ...p, promptIds: [...p.promptIds, newPrompt.id], updatedAt: new Date().toISOString() }
          : p
      ),
    };
  }

  return addActivity(newState, {
    projectId: newPrompt.projectId,
    type: 'prompt_added',
    description: `Added prompt "${newPrompt.title}"`,
  });
}

export function updatePrompt(state: AppState, id: string, updates: Partial<Prompt>): AppState {
  return {
    ...state,
    prompts: state.prompts.map((p) => (p.id === id ? { ...p, ...updates } : p)),
  };
}

export function deletePrompt(state: AppState, id: string): AppState {
  const prompt = state.prompts.find((p) => p.id === id);
  let newState = {
    ...state,
    prompts: state.prompts.filter((p) => p.id !== id),
  };
  // Unlink from project
  if (prompt?.projectId) {
    newState = {
      ...newState,
      projects: newState.projects.map((p) =>
        p.id === prompt.projectId
          ? { ...p, promptIds: p.promptIds.filter((pid) => pid !== id) }
          : p
      ),
    };
  }
  return newState;
}

// ---- Tools ----

export function addTool(state: AppState, tool: Omit<Tool, 'id' | 'createdAt'>): AppState {
  const newTool: Tool = {
    ...tool,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  return {
    ...state,
    tools: [newTool, ...(state.tools || [])],
  };
}

export function updateTool(state: AppState, id: string, updates: Partial<Tool>): AppState {
  return {
    ...state,
    tools: (state.tools || []).map((t) => (t.id === id ? { ...t, ...updates } : t)),
  };
}

export function deleteTool(state: AppState, id: string): AppState {
  return {
    ...state,
    tools: (state.tools || []).filter((t) => t.id !== id),
  };
}

// ---- Auto-Sync ----

function normalizeName(name: string): string {
  return name.toLowerCase().replace(/[-_\s]+/g, '');
}

// Normalize ~/projects/foo and /Users/x/projects/foo to just the folder name
function normalizePath(p: string): string {
  return p.replace(/\/$/, '').split('/').pop() || p;
}

export function autoAddNewProjects(state: AppState, detected: DetectedProject[]): { state: AppState; added: string[] } {
  // Build a set of folder names already tracked (handles ~/path vs /absolute/path)
  const trackedFolderNames = new Set(
    state.projects.map((p) => p.folderPath ? normalizePath(p.folderPath) : '').filter(Boolean)
  );
  const trackedTitles = new Set(state.projects.map((p) => normalizeName(p.title)));

  const untracked = detected.filter((d) => !trackedFolderNames.has(d.folderName) && !d.isEmpty);
  const added: string[] = [];

  let newState = state;
  for (const d of untracked) {
    const normalizedFolder = normalizeName(d.folderName);
    const normalizedTitle = normalizeName(d.suggestedTitle);

    // Check if an existing project matches by title but has no folderPath (or has a ~/... path)
    const existingMatch = newState.projects.find(
      (p) => normalizeName(p.title) === normalizedFolder || normalizeName(p.title) === normalizedTitle
    );

    if (existingMatch) {
      // Update folderPath to the absolute path so future checks work
      newState = {
        ...newState,
        projects: newState.projects.map((p) =>
          p.id === existingMatch.id ? { ...p, folderPath: d.folderPath } : p
        ),
      };
    } else if (!trackedTitles.has(normalizedTitle) && !trackedTitles.has(normalizedFolder)) {
      newState = addProject(newState, {
        title: d.suggestedTitle,
        summary: d.suggestedSummary,
        status: 'idea',
        category: d.suggestedCategory,
        tags: [],
        startedAt: new Date().toISOString(),
        difficulty: 'intermediate',
        notes: '',
        tasks: [],
        links: [],
        images: [],
        promptIds: [],
        techStack: d.suggestedTechStack,
        hardware: [],
        credentials: [],
        showcased: false,
        keyFeatures: [],
        percentComplete: 0,
        folderPath: d.folderPath,
      });
      added.push(d.suggestedTitle);
      trackedTitles.add(normalizedTitle);
    }
  }

  return { state: newState, added };
}

export function deduplicateProjects(state: AppState): AppState {
  // Map folder name → project for detecting dupes that share a folder
  const byFolder = new Map<string, Project>();
  const keep: Project[] = [];

  const score = (proj: Project) =>
    (proj.folderPath ? 10 : 0) +
    proj.links.length +
    proj.tasks.length +
    (proj.summary ? 1 : 0) +
    (proj.notes.length > 0 ? 1 : 0) +
    proj.techStack.length +
    proj.keyFeatures.length +
    proj.credentials.length +
    (proj.whatItDoes ? 1 : 0) +
    (proj.buildStory ? 1 : 0);

  for (const p of state.projects) {
    const folderKey = p.folderPath ? normalizePath(p.folderPath) : null;

    // Check if another project points to the same folder
    const existing = folderKey ? byFolder.get(folderKey) : null;
    if (existing) {
      // Merge: keep the richer one, absorb folderPath from either
      if (score(p) > score(existing)) {
        const merged = { ...p, folderPath: p.folderPath || existing.folderPath };
        const idx = keep.indexOf(existing);
        keep[idx] = merged;
        byFolder.set(folderKey!, merged);
      } else {
        const idx = keep.indexOf(existing);
        keep[idx] = { ...existing, folderPath: existing.folderPath || p.folderPath };
        byFolder.set(folderKey!, keep[idx]);
      }
    } else {
      if (folderKey) byFolder.set(folderKey, p);
      keep.push(p);
    }
  }

  if (keep.length === state.projects.length) return state;
  return { ...state, projects: keep };
}

export interface SyncChange {
  field: string;
  value: string;
}

export function syncProjectData(
  state: AppState,
  projectId: string,
  synced: SyncedProjectData
): { state: AppState; changes: SyncChange[] } {
  const project = state.projects.find((p) => p.id === projectId);
  if (!project) return { state, changes: [] };

  const updates: Partial<Project> = {};
  const changes: SyncChange[] = [];

  // summary: fill if blank
  if (project.summary === '') {
    const newSummary = synced.readmeSummary || synced.suggestedSummary;
    if (newSummary) {
      updates.summary = newSummary;
      changes.push({ field: 'summary', value: newSummary.slice(0, 60) });
    }
  }

  // startedAt: backdate if git first commit is older
  if (synced.gitFirstCommit) {
    const gitDate = new Date(synced.gitFirstCommit);
    const currentDate = new Date(project.startedAt);
    if (gitDate < currentDate) {
      updates.startedAt = synced.gitFirstCommit;
      changes.push({ field: 'startedAt', value: synced.gitFirstCommit });
    }
  }

  // updatedAt: always update from git last commit
  if (synced.gitLastCommit) {
    updates.updatedAt = synced.gitLastCommit;
    changes.push({ field: 'updatedAt', value: synced.gitLastCommit });
  }

  // techStack: fill if empty
  if (project.techStack.length === 0 && synced.techStack && synced.techStack.length > 0) {
    updates.techStack = synced.techStack;
    changes.push({ field: 'techStack', value: synced.techStack.join(', ') });
  }

  // keyFeatures: fill if empty
  if (project.keyFeatures.length === 0 && synced.readmeKeyFeatures && synced.readmeKeyFeatures.length > 0) {
    updates.keyFeatures = synced.readmeKeyFeatures;
    changes.push({ field: 'keyFeatures', value: `${synced.readmeKeyFeatures.length} features` });
  }

  // links: add GitHub repo URL if not already present
  if (synced.repositoryUrl) {
    const hasUrl = project.links.some((l) => l.url === synced.repositoryUrl);
    if (!hasUrl) {
      updates.links = [
        ...project.links,
        { id: generateId(), title: 'GitHub', url: synced.repositoryUrl, type: 'github' as const },
      ];
      changes.push({ field: 'links', value: synced.repositoryUrl });
    }
  }

  // category: fill if 'other'
  if (project.category === 'other' && synced.suggestedCategory && synced.suggestedCategory !== 'other') {
    updates.category = synced.suggestedCategory;
    changes.push({ field: 'category', value: synced.suggestedCategory });
  }

  if (changes.length === 0) return { state, changes };

  const newState = {
    ...state,
    projects: state.projects.map((p) =>
      p.id === projectId ? { ...p, ...updates } : p
    ),
  };

  return { state: newState, changes };
}

// ---- Reset ----

export function resetState(): AppState {
  const seed = getDefaultState();
  saveState(seed);
  return seed;
}
