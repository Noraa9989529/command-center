'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export default function MissionStatement() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="py-24 bg-card relative overflow-hidden">
      {/* Repeating text pattern background */}
      <div className="absolute inset-0 flex flex-col justify-center opacity-[0.03] pointer-events-none select-none">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="text-4xl md:text-6xl font-display font-bold whitespace-nowrap text-heading">
            Driven by Curiosity &mdash; Driven by Curiosity &mdash; Driven by Curiosity &mdash;
          </div>
        ))}
      </div>

      <div ref={ref} className="max-w-4xl mx-auto px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6 }}
        >
          {/* Decorative star */}
          <div className="text-showcase-accent text-3xl mb-6">&#x2731;</div>

          <p className="text-2xl md:text-4xl font-display font-medium text-heading leading-snug mb-10">
            I build things that live at the intersection of
            <span className="text-showcase-accent"> software</span> and
            <span className="text-showcase-accent"> hardware</span> &mdash;
            from thermal receipt printers to AI voice assistants to full-stack web apps.
          </p>

          <div className="flex items-center justify-center gap-4">
            <motion.a
              href="#work"
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="px-6 py-2.5 text-sm font-medium bg-heading text-card rounded-full hover:opacity-90 transition-opacity"
            >
              See the work
            </motion.a>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={isInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="text-showcase-accent text-xl"
            >
              &#x2731;
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
