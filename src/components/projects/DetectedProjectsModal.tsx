'use client';

import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { DetectedProject, CATEGORY_CONFIG } from '@/lib/types';

interface DetectedProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: DetectedProject[];
  loading: boolean;
  onAdd: (project: DetectedProject) => void;
  onAddAll: () => void;
}

export default function DetectedProjectsModal({
  isOpen,
  onClose,
  projects,
  loading,
  onAdd,
  onAddAll,
}: DetectedProjectsModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Scan for Projects" size="xl">
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-sub">Scanning ~/projects/...</p>
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-2">
          <svg className="w-10 h-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-sub">All folders are already tracked!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {projects.map((project) => {
            const catConfig = CATEGORY_CONFIG[project.suggestedCategory];
            return (
              <div
                key={project.folderPath}
                className="flex items-center gap-4 px-4 py-3 bg-card-alt border border-edge rounded-lg hover:border-faded transition-colors"
              >
                <span className="text-lg flex-shrink-0" title={catConfig.label}>
                  {catConfig.icon}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-heading truncate">
                      {project.suggestedTitle}
                    </span>
                    {project.isEmpty && (
                      <span className="text-xs text-muted italic">(empty folder)</span>
                    )}
                  </div>
                  <p className="text-xs text-sub truncate mt-0.5">
                    ~/projects/{project.folderName}
                  </p>
                  {project.suggestedTechStack.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {project.suggestedTechStack.map((tech) => (
                        <Badge key={tech} variant="cyan" size="sm">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => onAdd(project)}
                  className="flex-shrink-0 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/30 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
                >
                  Add
                </button>
              </div>
            );
          })}

          <div className="pt-3 border-t border-edge flex justify-end">
            <button
              onClick={onAddAll}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Add All ({projects.length})
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
