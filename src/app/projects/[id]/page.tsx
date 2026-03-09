'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import ProjectForm from '@/components/projects/ProjectForm';
import PromptCard from '@/components/prompts/PromptCard';
import { useStore } from '@/hooks/useStore';
import { updateProject, deleteProject } from '@/lib/store';
import {
  Project,
  ProjectTask,
  ProjectLink,
  ProjectCredential,
  STATUS_CONFIG,
  CATEGORY_CONFIG,
  DIFFICULTY_CONFIG,
} from '@/lib/types';
import { generateId, formatDate, cn, computePercentComplete } from '@/lib/utils';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { state, isLoaded, updateState } = useStore();
  const [showEditModal, setShowEditModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newCredLabel, setNewCredLabel] = useState('');
  const [newCredValue, setNewCredValue] = useState('');
  const [newCredType, setNewCredType] = useState<ProjectCredential['type']>('ip');
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'notes' | 'prompts' | 'showcase'>('overview');

  if (!isLoaded || !state) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const project = state.projects.find((p) => p.id === params.id);
  if (!project) {
    return (
      <div className="min-h-screen bg-page">
        <Sidebar />
        <div className="ml-64 flex items-center justify-center h-screen">
          <div className="text-center">
            <h2 className="text-xl font-bold text-heading mb-2">Project Not Found</h2>
            <Link href="/projects" className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-500">
              &larr; Back to Projects
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const projectId = project.id;
  const statusConf = STATUS_CONFIG[project.status];
  const catConf = CATEGORY_CONFIG[project.category];
  const diffConf = DIFFICULTY_CONFIG[project.difficulty];
  const linkedPrompts = state.prompts.filter((p) => p.projectId === projectId);
  const completedTasks = project.tasks.filter((t) => t.completed).length;

  function handleEditSubmit(updates: Partial<Project>) {
    updateState((s) => updateProject(s, projectId, updates));
    setShowEditModal(false);
  }

  function handleStatusChange(newStatus: Project['status']) {
    updateState((s) => updateProject(s, projectId, { status: newStatus }));
  }

  function handleAddTask() {
    if (!newTaskTitle.trim()) return;
    const newTask: ProjectTask = {
      id: generateId(),
      title: newTaskTitle.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    updateState((s) => {
      const cur = s.projects.find((p) => p.id === projectId);
      if (!cur) return s;
      const tasks = [...cur.tasks, newTask];
      return updateProject(s, projectId, {
        tasks,
        percentComplete: computePercentComplete(tasks),
      });
    });
    setNewTaskTitle('');
  }

  function handleToggleTask(taskId: string) {
    updateState((s) => {
      const cur = s.projects.find((p) => p.id === projectId);
      if (!cur) return s;
      const tasks = cur.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      return updateProject(s, projectId, {
        tasks,
        percentComplete: computePercentComplete(tasks),
      });
    });
  }

  function handleDeleteTask(taskId: string) {
    updateState((s) => {
      const cur = s.projects.find((p) => p.id === projectId);
      if (!cur) return s;
      const tasks = cur.tasks.filter((t) => t.id !== taskId);
      return updateProject(s, projectId, {
        tasks,
        percentComplete: computePercentComplete(tasks),
      });
    });
  }

  function handleAddLink() {
    if (!newLinkTitle.trim() || !newLinkUrl.trim()) return;
    const newLink: ProjectLink = {
      id: generateId(),
      title: newLinkTitle.trim(),
      url: newLinkUrl.trim(),
      type: 'other',
    };
    updateState((s) => {
      const cur = s.projects.find((p) => p.id === projectId);
      if (!cur) return s;
      return updateProject(s, projectId, { links: [...cur.links, newLink] });
    });
    setNewLinkTitle('');
    setNewLinkUrl('');
  }

  function handleAddCredential() {
    if (!newCredLabel.trim() || !newCredValue.trim()) return;
    const newCred: ProjectCredential = {
      id: generateId(),
      label: newCredLabel.trim(),
      value: newCredValue.trim(),
      type: newCredType,
    };
    updateState((s) => {
      const cur = s.projects.find((p) => p.id === projectId);
      if (!cur) return s;
      return updateProject(s, projectId, { credentials: [...(cur.credentials || []), newCred] });
    });
    setNewCredLabel('');
    setNewCredValue('');
    setNewCredType('ip');
  }

  function handleDeleteCredential(credId: string) {
    updateState((s) => {
      const cur = s.projects.find((p) => p.id === projectId);
      if (!cur) return s;
      return updateProject(s, projectId, {
        credentials: (cur.credentials || []).filter((c) => c.id !== credId),
      });
    });
  }

  function handleDeleteProject() {
    if (confirm('Are you sure you want to delete this project?')) {
      updateState((s) => deleteProject(s, projectId));
      router.push('/projects');
    }
  }

  function handleNotesChange(notes: string) {
    updateState((s) => updateProject(s, projectId, { notes }));
  }

  const tabs = [
    { key: 'overview' as const, label: 'Overview' },
    { key: 'tasks' as const, label: `Tasks (${project.tasks.length})` },
    { key: 'notes' as const, label: 'Notes' },
    { key: 'prompts' as const, label: `Prompts (${linkedPrompts.length})` },
    ...(project.status === 'completed' ? [{ key: 'showcase' as const, label: 'Showcase' }] : []),
  ];

  const inputClass = 'flex-1 bg-input border border-edge rounded-lg px-3 py-1.5 text-xs text-heading placeholder-muted focus:outline-none focus:border-indigo-300';

  return (
    <div className="min-h-screen bg-page">
      <Sidebar />
      <div className="ml-64">
        <Header state={state} />

        <main className="px-8 py-6 max-w-5xl">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted mb-6">
            <Link href="/projects" className="hover:text-body transition-colors">
              Projects
            </Link>
            <span>/</span>
            <span className="text-body">{project.title}</span>
          </div>

          {/* Header */}
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{catConf.icon}</span>
                {(() => {
                  const primaryLink = project.links.find((l) => l.type === 'demo') || project.links.find((l) => l.type === 'github') || project.links[0];
                  return primaryLink ? (
                    <a href={primaryLink.url} target="_blank" rel="noopener noreferrer" className="text-2xl font-bold text-heading hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                      {project.title}
                    </a>
                  ) : (
                    <h1 className="text-2xl font-bold text-heading">{project.title}</h1>
                  );
                })()}
                <Badge
                  variant={
                    project.status === 'completed'
                      ? 'emerald'
                      : project.status === 'building'
                      ? 'amber'
                      : project.status === 'paused'
                      ? 'gray'
                      : project.status === 'planning'
                      ? 'blue'
                      : 'purple'
                  }
                  size="md"
                >
                  {statusConf.label}
                </Badge>
              </div>
              <p className="text-sub">{project.summary}</p>
            </div>

            <div className="flex items-center gap-2">
              {project.folderPath && (
                <button
                  onClick={() => {
                    const fullPath = project.folderPath!.replace('~', '/Users/aaronelsen');
                    navigator.clipboard.writeText(`cd ${fullPath}`);
                    const btn = document.activeElement as HTMLButtonElement;
                    const original = btn.textContent;
                    btn.textContent = 'Copied!';
                    setTimeout(() => { btn.textContent = original; }, 1500);
                  }}
                  className="px-3 py-2 text-sm text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors flex items-center gap-1.5"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                  </svg>
                  Open Folder
                </button>
              )}
              <button
                onClick={() => setShowEditModal(true)}
                className="px-3 py-2 text-sm text-body border border-edge rounded-lg hover:bg-hover-bg transition-colors"
              >
                Edit
              </button>
              <button
                onClick={handleDeleteProject}
                className="px-3 py-2 text-sm text-red-500 border border-edge rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>

          {/* Meta info bar */}
          <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-sub">
            <span>Started {formatDate(project.startedAt)}</span>
            <span>&middot;</span>
            <span className={diffConf.color}>{diffConf.label}</span>
            {project.cost && (
              <>
                <span>&middot;</span>
                <span>Cost: {project.cost}</span>
              </>
            )}
            <span>&middot;</span>
            <span>{catConf.label}</span>
            {project.folderPath && (
              <>
                <span>&middot;</span>
                <span className="font-mono text-xs text-muted">{project.folderPath}</span>
              </>
            )}
          </div>

          {/* Status quick-change */}
          <div className="flex flex-wrap gap-2 mb-6">
            {(['idea', 'planning', 'building', 'paused', 'completed', 'archived'] as const).map(
              (s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  className={cn(
                    'px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors',
                    project.status === s
                      ? `${STATUS_CONFIG[s].bgColor} border-current ${STATUS_CONFIG[s].color}`
                      : 'border-edge text-muted hover:text-body hover:border-faded'
                  )}
                >
                  {STATUS_CONFIG[s].label}
                </button>
              )
            )}
            <div className="w-px h-6 bg-edge mx-1" />
            <button
              onClick={() =>
                updateState((s) => updateProject(s, projectId, { showcased: !project.showcased }))
              }
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors flex items-center gap-1.5',
                project.showcased
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-500/10 dark:border-indigo-500/30 dark:text-indigo-400'
                  : 'border-edge text-muted hover:text-body hover:border-faded'
              )}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              {project.showcased ? 'Showcased' : 'Add to Showcase'}
            </button>
          </div>

          {/* Progress */}
          {project.tasks.length > 0 && (
            <div className="bg-card border border-edge rounded-xl p-4 mb-6 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-sub">
                  {completedTasks}/{project.tasks.length} tasks completed
                </span>
                <span className="text-sm font-medium text-heading">{project.percentComplete}%</span>
              </div>
              <div className="w-full h-2 bg-edge-soft rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${project.percentComplete}%` }}
                />
              </div>
            </div>
          )}

          {/* Tags + Tech */}
          <div className="flex flex-wrap gap-2 mb-6">
            {project.tags.map((tag) => (
              <span key={tag} className="text-xs text-sub bg-card-alt dark:bg-slate-700 px-2.5 py-1 rounded-lg">
                {tag}
              </span>
            ))}
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="text-xs text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-100 dark:border-blue-500/20"
              >
                {tech}
              </span>
            ))}
            {project.hardware.map((hw) => (
              <span
                key={hw}
                className="text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-100 dark:border-amber-500/20"
              >
                {hw}
              </span>
            ))}
          </div>

          {/* Tabs */}
          <div className="border-b border-edge mb-6">
            <div className="flex gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px',
                    activeTab === tab.key
                      ? 'text-indigo-600 dark:text-indigo-400 border-indigo-600 dark:border-indigo-400'
                      : 'text-sub border-transparent hover:text-body'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Links / Resources */}
              <div className="bg-card border border-edge rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-body mb-3">Links & Resources</h3>
                <div className="space-y-2 mb-4">
                  {project.links.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors"
                    >
                      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                        />
                      </svg>
                      {link.title}
                    </a>
                  ))}
                  {project.links.length === 0 && (
                    <p className="text-xs text-muted">No links added yet.</p>
                  )}
                </div>
                {/* Add link */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newLinkTitle}
                    onChange={(e) => setNewLinkTitle(e.target.value)}
                    placeholder="Link title"
                    className={inputClass}
                  />
                  <input
                    type="url"
                    value={newLinkUrl}
                    onChange={(e) => setNewLinkUrl(e.target.value)}
                    placeholder="URL"
                    className={inputClass}
                  />
                  <button
                    onClick={handleAddLink}
                    disabled={!newLinkTitle.trim() || !newLinkUrl.trim()}
                    className="px-3 py-1.5 text-xs bg-card-alt dark:bg-slate-700 text-body rounded-lg hover:bg-hover-bg transition-colors disabled:opacity-30"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Credentials / Connection Info */}
              <div className="bg-card border border-edge rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-body mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Credentials & Connection Info
                </h3>
                <div className="space-y-2 mb-4">
                  {(project.credentials || []).map((cred) => (
                    <div
                      key={cred.id}
                      className="flex items-center gap-3 py-2 px-3 bg-card-alt rounded-lg group"
                    >
                      <span className="text-xs font-medium text-muted uppercase w-16 shrink-0">
                        {cred.type}
                      </span>
                      <span className="text-sm text-body font-medium min-w-0 truncate">
                        {cred.label}
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(cred.value);
                          const el = document.getElementById(`cred-${cred.id}`);
                          if (el) {
                            el.textContent = 'Copied!';
                            setTimeout(() => { el.textContent = cred.value; }, 1500);
                          }
                        }}
                        className="ml-auto font-mono text-sm text-body bg-card px-2.5 py-1 rounded border border-edge hover:border-faded hover:text-heading transition-colors cursor-pointer"
                        title="Click to copy"
                      >
                        <span id={`cred-${cred.id}`}>{cred.value}</span>
                      </button>
                      <button
                        onClick={() => handleDeleteCredential(cred.id)}
                        className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-500 transition-all"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                  {(!project.credentials || project.credentials.length === 0) && (
                    <p className="text-xs text-muted">No credentials saved. Add IPs, passwords, API keys, etc.</p>
                  )}
                </div>
                {/* Add credential */}
                <div className="flex gap-2">
                  <select
                    value={newCredType}
                    onChange={(e) => setNewCredType(e.target.value as ProjectCredential['type'])}
                    className="bg-input border border-edge rounded-lg px-2 py-1.5 text-xs text-body focus:outline-none focus:border-indigo-300"
                  >
                    <option value="ip">IP</option>
                    <option value="password">Password</option>
                    <option value="username">Username</option>
                    <option value="api-key">API Key</option>
                    <option value="port">Port</option>
                    <option value="url">URL</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    type="text"
                    value={newCredLabel}
                    onChange={(e) => setNewCredLabel(e.target.value)}
                    placeholder="Label (e.g. Pi SSH)"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={newCredValue}
                    onChange={(e) => setNewCredValue(e.target.value)}
                    placeholder="Value (e.g. 192.168.1.42)"
                    className={inputClass}
                  />
                  <button
                    onClick={handleAddCredential}
                    disabled={!newCredLabel.trim() || !newCredValue.trim()}
                    className="px-3 py-1.5 text-xs bg-card-alt dark:bg-slate-700 text-body rounded-lg hover:bg-hover-bg transition-colors disabled:opacity-30"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Tech & Hardware */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-card border border-edge rounded-xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-body mb-3">Tech Stack</h3>
                  {project.techStack.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 text-xs bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 rounded-lg border border-blue-100 dark:border-blue-500/20"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted">No tech stack specified.</p>
                  )}
                </div>
                <div className="bg-card border border-edge rounded-xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-body mb-3">Hardware</h3>
                  {project.hardware.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {project.hardware.map((hw) => (
                        <span
                          key={hw}
                          className="px-2.5 py-1 text-xs bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 rounded-lg border border-amber-100 dark:border-amber-500/20"
                        >
                          {hw}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted">No hardware specified.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="bg-card border border-edge rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTask()}
                  placeholder="Add a new task... (Enter to save)"
                  className="flex-1 bg-input border border-edge rounded-lg px-3 py-2 text-sm text-heading placeholder-muted focus:outline-none focus:border-indigo-300"
                />
                <button
                  onClick={handleAddTask}
                  disabled={!newTaskTitle.trim()}
                  className="px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-sm rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors disabled:opacity-30"
                >
                  Add
                </button>
              </div>

              <div className="space-y-1">
                {project.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 py-2 px-2 rounded-lg hover:bg-hover-bg group"
                  >
                    <button
                      onClick={() => handleToggleTask(task.id)}
                      className={cn(
                        'w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors',
                        task.completed
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                          : 'border-faded hover:border-muted'
                      )}
                    >
                      {task.completed && (
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                    <span
                      className={cn(
                        'flex-1 text-sm',
                        task.completed ? 'text-muted line-through' : 'text-body'
                      )}
                    >
                      {task.title}
                    </span>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 text-xs text-red-400 hover:text-red-500 transition-all"
                    >
                      &times;
                    </button>
                  </div>
                ))}
                {project.tasks.length === 0 && (
                  <p className="text-sm text-muted text-center py-6">
                    No tasks yet. Add your first one above.
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="bg-card border border-edge rounded-xl p-5 shadow-sm">
              <textarea
                value={project.notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Write your working notes, thoughts, ideas, gotchas, and progress updates here..."
                rows={16}
                className="w-full bg-transparent text-sm text-body placeholder-muted resize-none focus:outline-none font-mono leading-relaxed"
              />
            </div>
          )}

          {activeTab === 'prompts' && (
            <div className="space-y-4">
              {linkedPrompts.length > 0 ? (
                linkedPrompts.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} project={project} />
                ))
              ) : (
                <div className="bg-card border border-edge rounded-xl p-8 text-center shadow-sm">
                  <p className="text-sm text-sub mb-2">No prompts linked to this project.</p>
                  <Link
                    href="/prompts"
                    className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors"
                  >
                    Go to Prompt Vault &rarr;
                  </Link>
                </div>
              )}
            </div>
          )}

          {activeTab === 'showcase' && project.status === 'completed' && (
            <div className="space-y-6">
              {/* Showcase preview */}
              <div className="bg-gradient-to-br from-indigo-50 via-blue-50 to-emerald-50 dark:from-indigo-500/10 dark:via-blue-500/10 dark:to-emerald-500/10 border border-edge rounded-xl p-8 shadow-sm">
                <h2 className="text-xl font-bold text-heading mb-4">{project.title}</h2>
                {project.whatItDoes && (
                  <p className="text-body mb-6">{project.whatItDoes}</p>
                )}

                {project.keyFeatures.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-body mb-3">Key Features</h3>
                    <div className="space-y-2">
                      {project.keyFeatures.map((f, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <span className="text-emerald-500 dark:text-emerald-400 mt-0.5">&blacktriangleright;</span>
                          <span className="text-sm text-body">{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {project.buildStory && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-body mb-2">Build Story</h3>
                    <p className="text-sm text-body">{project.buildStory}</p>
                  </div>
                )}

                {project.lessonsLearned && (
                  <div>
                    <h3 className="text-sm font-semibold text-body mb-2">Lessons Learned</h3>
                    <p className="text-sm text-body">{project.lessonsLearned}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Project"
        size="lg"
      >
        <ProjectForm
          initialData={project}
          onSubmit={handleEditSubmit}
          onCancel={() => setShowEditModal(false)}
          mode="edit"
        />
      </Modal>
    </div>
  );
}
