'use client';

import { useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Project, CATEGORY_CONFIG } from '@/lib/types';

interface ProjectShowcaseProps {
  projects: Project[];
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [showStory, setShowStory] = useState(false);
  const isEven = index % 2 === 0;
  const catConf = CATEGORY_CONFIG[project.category];
  const demoLink =
    project.links.find((l) => l.type === 'demo')?.url ||
    project.links.find((l) => l.type === 'github')?.url ||
    project.links[0]?.url;

  const numberStr = String(index + 1).padStart(2, '0');

  return (
    <article ref={ref} className="relative">
      {/* Giant translucent number */}
      <motion.div
        initial={{ x: isEven ? -60 : 60, opacity: 0 }}
        animate={isInView ? { x: 0, opacity: 1 } : undefined}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`absolute -top-8 ${isEven ? 'left-0' : 'right-0'} pointer-events-none select-none`}
      >
        <span className="text-[8rem] md:text-[12rem] font-display font-bold leading-none text-showcase-number">
          {numberStr}
        </span>
      </motion.div>

      {/* Category label with accent line + star */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : undefined}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="relative z-10 flex items-center gap-3 mb-6 pt-16 md:pt-20"
      >
        <div className="w-8 h-px bg-showcase-accent" />
        <span className="text-xs text-muted uppercase tracking-[0.2em]">
          {catConf.icon} {catConf.label}
        </span>
        <span className="text-showcase-accent/30 text-xs">&#x2731;</span>
        {project.completedAt && (
          <span className="text-xs text-muted ml-auto">
            {new Date(project.completedAt).getFullYear()}
          </span>
        )}
      </motion.div>

      <div className={`relative z-10 grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 ${!isEven ? 'lg:[direction:rtl]' : ''}`}>
        {/* Emoji hero card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6, delay: 0.15 }}
          className={`lg:col-span-2 ${!isEven ? 'lg:[direction:ltr]' : ''}`}
        >
          {demoLink ? (
            <a href={demoLink} target="_blank" rel="noopener noreferrer" className="block group/card">
              <EmojiCard icon={catConf.icon} project={project} />
            </a>
          ) : (
            <div className="group/card">
              <EmojiCard icon={catConf.icon} project={project} />
            </div>
          )}
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5, delay: 0.25 }}
          className={`lg:col-span-3 ${!isEven ? 'lg:[direction:ltr]' : ''}`}
        >
          {demoLink ? (
            <a href={demoLink} target="_blank" rel="noopener noreferrer">
              <h2 className="text-3xl md:text-5xl font-display font-bold text-heading mb-4 hover:text-showcase-accent transition-colors">
                {project.title}
              </h2>
            </a>
          ) : (
            <h2 className="text-3xl md:text-5xl font-display font-bold text-heading mb-4">
              {project.title}
            </h2>
          )}

          <p className="text-base md:text-lg text-sub leading-relaxed mb-8">
            {project.whatItDoes || project.summary}
          </p>

          {/* Key features with dash prefix */}
          {project.keyFeatures.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : undefined}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="space-y-2.5 mb-8"
            >
              {project.keyFeatures.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={isInView ? { opacity: 1, x: 0 } : undefined}
                  transition={{ duration: 0.4, delay: 0.35 + i * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <span className="text-showcase-accent font-mono mt-0.5">&mdash;</span>
                  <span className="text-sm text-body">{feature}</span>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Build story accordion */}
          {project.buildStory && (
            <div className="mb-6">
              <button
                onClick={() => setShowStory(!showStory)}
                className="text-sm text-showcase-accent hover:opacity-80 transition-opacity flex items-center gap-1.5"
              >
                {showStory ? 'Hide' : 'Read'} the build story
                <motion.svg
                  animate={{ rotate: showStory ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </motion.svg>
              </button>

              <AnimatePresence>
                {showStory && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pl-4 border-l-2 border-showcase-accent/30">
                      <p className="text-sm text-sub leading-relaxed mb-4">
                        {project.buildStory}
                      </p>
                      {project.lessonsLearned && (
                        <div>
                          <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                            Lessons Learned
                          </span>
                          <p className="text-sm text-sub mt-1 leading-relaxed">
                            {project.lessonsLearned}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Cost + difficulty */}
          <div className="flex items-center gap-4 text-xs text-muted">
            {project.cost && (
              <span>
                Build cost: <span className="text-body">{project.cost}</span>
              </span>
            )}
            <span>
              Difficulty: <span className="text-body capitalize">{project.difficulty}</span>
            </span>
          </div>
        </motion.div>
      </div>
    </article>
  );
}

function EmojiCard({ icon, project }: { icon: string; project: Project }) {
  return (
    <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-page to-card-alt border border-edge transition-all duration-300 group-hover/card:border-showcase-accent/40 group-hover/card:shadow-[0_0_30px_rgba(99,102,241,0.08)]">
      {/* Star decoration */}
      <div className="absolute top-4 right-4 text-showcase-accent/10 text-xl">&#x2731;</div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-7xl md:text-8xl group-hover/card:scale-110 transition-transform duration-500">
          {icon}
        </span>
      </div>
      {/* Tech pills overlay */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5">
        {project.techStack.slice(0, 4).map((tech) => (
          <span
            key={tech}
            className="px-2 py-0.5 text-[10px] font-medium bg-card/80 backdrop-blur-sm text-indigo-700 dark:text-indigo-400 rounded-full border border-indigo-100 dark:border-indigo-500/20"
          >
            {tech}
          </span>
        ))}
        {project.hardware.slice(0, 2).map((hw) => (
          <span
            key={hw}
            className="px-2 py-0.5 text-[10px] font-medium bg-card/80 backdrop-blur-sm text-amber-700 dark:text-amber-400 rounded-full border border-amber-100 dark:border-amber-500/20"
          >
            {hw}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  if (projects.length === 0) {
    return (
      <div className="text-center py-24">
        <div className="text-5xl mb-4">{'\u{1F3D7}\uFE0F'}</div>
        <h3 className="text-xl font-semibold text-heading mb-2">No completed projects yet</h3>
        <p className="text-sub">Projects appear here when marked as completed.</p>
      </div>
    );
  }

  return (
    <main id="work" className="max-w-6xl mx-auto px-6 py-16">
      <div className="space-y-32">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </main>
  );
}
