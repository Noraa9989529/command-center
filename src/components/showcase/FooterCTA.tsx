'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

export default function FooterCTA() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <footer ref={ref} className="bg-[#0a0e1a] py-32 relative overflow-hidden">
      {/* Repeating background text */}
      <div className="absolute inset-0 flex flex-col justify-center opacity-[0.02] pointer-events-none select-none">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="text-5xl md:text-8xl font-display font-bold whitespace-nowrap text-white">
            Let&apos;s Build &mdash; Let&apos;s Build &mdash; Let&apos;s Build &mdash; Let&apos;s Build &mdash;
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6 }}
        >
          {/* Decorative star */}
          <div className="text-indigo-400/40 text-4xl mb-8">&#x2731;</div>

          <h2 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-6">
            Let&apos;s build
          </h2>
          <h2 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-indigo-400 mb-10">
            something.
          </h2>

          <div className="h-px w-48 mx-auto bg-gradient-to-r from-transparent via-white/20 to-transparent mb-10" />

          <p className="text-xs text-white/30 uppercase tracking-widest">
            Built with curiosity and caffeine
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
