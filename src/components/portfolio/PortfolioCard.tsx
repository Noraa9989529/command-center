'use client';

import Link from 'next/link';
import { Project, CATEGORY_CONFIG } from '@/lib/types';
import Badge from '@/components/ui/Badge';

interface PortfolioCardProps {
  project: Project;
}

export default function PortfolioCard({ project }: PortfolioCardProps) {
  const catConf = CATEGORY_CONFIG[project.category];

  return (
    <Link href={`/projects/${project.id}`}>
      <div className="card-hover group bg-card border border-edge rounded-xl overflow-hidden cursor-pointer hover:border-faded shadow-sm">
        {/* Hero area */}
        <div className="relative h-40 bg-gradient-to-br from-indigo-50 via-blue-50 to-emerald-50 dark:from-indigo-500/10 dark:via-blue-500/10 dark:to-emerald-500/10 flex items-center justify-center overflow-hidden">
          <span className="text-5xl group-hover:scale-110 transition-transform duration-300">
            {catConf.icon}
          </span>
          {/* Completion badge */}
          <div className="absolute top-3 right-3">
            <Badge variant="emerald" size="sm">
              Completed
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="text-lg font-bold text-heading mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {project.title}
          </h3>
          <p className="text-sm text-sub line-clamp-2 mb-4">
            {project.whatItDoes || project.summary}
          </p>

          {/* Key features preview */}
          {project.keyFeatures.length > 0 && (
            <div className="space-y-1 mb-4">
              {project.keyFeatures.slice(0, 3).map((feature, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-emerald-500 dark:text-emerald-400 mt-0.5 text-xs">&blacktriangleright;</span>
                  <span className="text-xs text-sub line-clamp-1">{feature}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tech stack */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {project.techStack.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 text-xs bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 rounded border border-blue-100 dark:border-blue-500/20"
              >
                {tech}
              </span>
            ))}
            {project.hardware.slice(0, 2).map((hw) => (
              <span
                key={hw}
                className="px-2 py-0.5 text-xs bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 rounded border border-amber-100 dark:border-amber-500/20"
              >
                {hw}
              </span>
            ))}
          </div>

          {/* Cost */}
          {project.cost && (
            <div className="text-xs text-muted">
              Build cost: <span className="text-body">{project.cost}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
