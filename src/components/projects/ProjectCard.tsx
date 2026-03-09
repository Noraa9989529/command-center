'use client';

import Link from 'next/link';
import { Project, STATUS_CONFIG, CATEGORY_CONFIG, DIFFICULTY_CONFIG } from '@/lib/types';
import { formatRelativeTime, cn } from '@/lib/utils';
import Badge from '@/components/ui/Badge';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const statusConf = STATUS_CONFIG[project.status];
  const catConf = CATEGORY_CONFIG[project.category];
  const diffConf = DIFFICULTY_CONFIG[project.difficulty];
  const completedTasks = project.tasks.filter((t) => t.completed).length;
  const totalTasks = project.tasks.length;

  return (
    <Link href={`/projects/${project.id}`}>
      <div className="card-hover bg-card border border-edge rounded-xl p-5 hover:border-faded cursor-pointer h-full flex flex-col shadow-sm">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg shrink-0">{catConf.icon}</span>
            <h3 className="font-semibold text-heading truncate">{project.title}</h3>
          </div>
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
          >
            {statusConf.label}
          </Badge>
        </div>

        {/* Summary */}
        <p className="text-sm text-sub line-clamp-2 mb-4 flex-1">{project.summary}</p>

        {/* Progress bar (if tasks exist) */}
        {totalTasks > 0 && (
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-sub">
                {completedTasks}/{totalTasks} tasks
              </span>
              <span className="text-xs text-sub">{project.percentComplete}%</span>
            </div>
            <div className="w-full h-1.5 bg-edge-soft rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full progress-animated"
                style={{ width: `${project.percentComplete}%` }}
              />
            </div>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {project.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="text-xs text-sub bg-card-alt dark:bg-slate-700 px-2 py-0.5 rounded">
              {tag}
            </span>
          ))}
          {project.tags.length > 4 && (
            <span className="text-xs text-muted">+{project.tags.length - 4}</span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-edge-soft">
          <span className={cn('text-xs', diffConf.color)}>{diffConf.label}</span>
          <span className="text-xs text-muted">
            Updated {formatRelativeTime(project.updatedAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
