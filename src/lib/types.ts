// ============================================================
// Data Model — Command Center
// Designed for future expansion to DB, auth, cloud sync, etc.
// ============================================================

export type ProjectStatus =
  | 'idea'
  | 'planning'
  | 'building'
  | 'paused'
  | 'completed'
  | 'archived';

export type ProjectCategory =
  | 'electronics'
  | 'raspberry-pi'
  | 'arduino'
  | 'ai'
  | 'web'
  | 'game'
  | 'business-idea'
  | 'automation'
  | 'experimental'
  | 'hardware'
  | 'mobile'
  | 'other';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type BrainDumpStatus = 'raw' | 'kept' | 'converted' | 'archived';

export interface BrainDumpEntry {
  id: string;
  content: string;
  createdAt: string;
  status: BrainDumpStatus;
  tags: string[];
  convertedToProjectId?: string;
}

export interface ProjectTask {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface ProjectLink {
  id: string;
  title: string;
  url: string;
  type: 'github' | 'docs' | 'resource' | 'demo' | 'other';
}

export interface ProjectCredential {
  id: string;
  label: string;
  value: string;
  type: 'ip' | 'password' | 'username' | 'api-key' | 'port' | 'url' | 'other';
}

export interface Project {
  id: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  category: ProjectCategory;
  tags: string[];
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
  difficulty: Difficulty;
  cost?: string;
  notes: string;
  tasks: ProjectTask[];
  links: ProjectLink[];
  images: string[];
  promptIds: string[];
  techStack: string[];
  hardware: string[];
  // Portfolio / showcase fields
  heroImage?: string;
  whatItDoes?: string;
  keyFeatures: string[];
  buildStory?: string;
  lessonsLearned?: string;
  // Credentials / connection info
  credentials: ProjectCredential[];
  // Whether to feature on the showcase page (independent of status)
  showcased: boolean;
  // Computed-friendly field
  percentComplete: number;
  // Future: local folder path
  folderPath?: string;
}

export interface Prompt {
  id: string;
  title: string;
  content: string;
  projectId?: string;
  aiTool: string;
  resultNotes: string;
  createdAt: string;
  tags: string[];
}

export interface ActivityLogEntry {
  id: string;
  projectId?: string;
  type: 'created' | 'updated' | 'completed' | 'status_change' | 'brain_dump' | 'prompt_added';
  description: string;
  timestamp: string;
}

export interface Tool {
  id: string;
  name: string;
  url: string;
  description: string;
  createdAt: string;
}

// Store shape — single source of truth
export interface AppState {
  brainDumps: BrainDumpEntry[];
  projects: Project[];
  prompts: Prompt[];
  tools: Tool[];
  activityLog: ActivityLogEntry[];
}

// Status display config
export const STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bgColor: string }> = {
  idea: { label: 'Idea', color: 'text-purple-700', bgColor: 'bg-purple-50' },
  planning: { label: 'Planning', color: 'text-blue-700', bgColor: 'bg-blue-50' },
  building: { label: 'Building', color: 'text-amber-700', bgColor: 'bg-amber-50' },
  paused: { label: 'Paused', color: 'text-gray-500', bgColor: 'bg-gray-100' },
  completed: { label: 'Completed', color: 'text-emerald-700', bgColor: 'bg-emerald-50' },
  archived: { label: 'Archived', color: 'text-gray-400', bgColor: 'bg-gray-50' },
};

export const CATEGORY_CONFIG: Record<ProjectCategory, { label: string; icon: string }> = {
  'electronics': { label: 'Electronics', icon: '⚡' },
  'raspberry-pi': { label: 'Raspberry Pi', icon: '🥧' },
  'arduino': { label: 'Arduino', icon: '🔌' },
  'ai': { label: 'AI', icon: '🤖' },
  'web': { label: 'Web', icon: '🌐' },
  'game': { label: 'Game', icon: '🎮' },
  'business-idea': { label: 'Business Idea', icon: '💡' },
  'automation': { label: 'Automation', icon: '⚙️' },
  'experimental': { label: 'Experimental', icon: '🧪' },
  'hardware': { label: 'Hardware', icon: '🔧' },
  'mobile': { label: 'Mobile', icon: '📱' },
  'other': { label: 'Other', icon: '📦' },
};

export const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; color: string }> = {
  beginner: { label: 'Beginner', color: 'text-green-600' },
  intermediate: { label: 'Intermediate', color: 'text-blue-600' },
  advanced: { label: 'Advanced', color: 'text-orange-600' },
  expert: { label: 'Expert', color: 'text-red-600' },
};

// Sync result data from deep project scan
export interface SyncedProjectData {
  folderPath: string;
  suggestedTitle?: string;
  suggestedSummary?: string;
  suggestedCategory?: ProjectCategory;
  techStack?: string[];
  repositoryUrl?: string;
  gitFirstCommit?: string;
  gitLastCommit?: string;
  gitTotalCommits?: number;
  readmeSummary?: string;
  readmeKeyFeatures?: string[];
}

// Auto-detect projects feature
export interface DetectedProject {
  folderName: string;
  folderPath: string;
  suggestedTitle: string;
  suggestedSummary: string;
  suggestedCategory: ProjectCategory;
  suggestedTechStack: string[];
  hasPackageJson: boolean;
  isEmpty: boolean;
}
