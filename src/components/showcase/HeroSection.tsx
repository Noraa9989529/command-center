'use client';

import { motion } from 'framer-motion';

const lineReveal = {
  hidden: { y: '100%' },
  visible: (i: number) => ({
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 100,
      damping: 20,
      delay: i * 0.15,
    },
  }),
};

export default function HeroSection() {
  return (
    <header className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-card">
      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full bg-indigo-500/5 blur-[120px] animate-glow-pulse" />
      </div>

      {/* Decorative elements */}
      <motion.div
        initial={{ opacity: 0, rotate: -20 }}
        animate={{ opacity: 0.06, rotate: 0 }}
        transition={{ delay: 1.0, duration: 0.8 }}
        className="absolute top-20 right-[15%] text-[8rem] font-display font-bold text-heading pointer-events-none select-none"
      >
        &#x00AE;
      </motion.div>

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        {/* Byline — name as subtle attribution */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-xs text-muted uppercase tracking-[0.3em] mb-10"
        >
          Aaron Elsen
        </motion.div>

        {/* Main headline — project-focused */}
        <h1 className="font-display font-bold tracking-tight mb-8">
          <div className="overflow-hidden">
            <motion.div
              variants={lineReveal}
              initial="hidden"
              animate="visible"
              custom={0}
              className="text-6xl md:text-7xl lg:text-[8rem] leading-[0.9] text-heading"
            >
              The Build
            </motion.div>
          </div>
          <div className="overflow-hidden">
            <motion.div
              variants={lineReveal}
              initial="hidden"
              animate="visible"
              custom={1}
              className="text-6xl md:text-7xl lg:text-[8rem] leading-[0.9] text-showcase-accent"
            >
              Portfolio
            </motion.div>
          </div>
        </h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-lg md:text-xl text-sub max-w-2xl mx-auto mb-10"
        >
          Hardware hacks, creative code, full-stack apps, and everything in between.
          Each project went from idea to reality.
        </motion.p>

        {/* Discipline tags */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-muted"
        >
          <span>Full-Stack Dev</span>
          <span className="text-showcase-accent">&#x2731;</span>
          <span>Hardware Builds</span>
          <span className="text-showcase-accent">&#x2731;</span>
          <span>AI / ML</span>
          <span className="text-showcase-accent">&#x2731;</span>
          <span>Creative Code</span>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2"
      >
        <div className="flex flex-col items-center gap-2 text-muted">
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </motion.div>
        </div>
      </motion.div>
    </header>
  );
}
