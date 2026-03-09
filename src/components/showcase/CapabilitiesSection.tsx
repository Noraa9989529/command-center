'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const capabilities = [
  {
    number: '01',
    title: 'Full-Stack Development',
    description: 'Next.js, React, Express, Python. End-to-end applications from database to deploy.',
  },
  {
    number: '02',
    title: 'Hardware & IoT',
    description: 'Raspberry Pi, Arduino, ESP32, thermal printers. Bridging the physical and digital.',
  },
  {
    number: '03',
    title: 'AI & Machine Learning',
    description: 'Voice assistants, GPT integrations, Whisper, computer vision. Making machines useful.',
  },
  {
    number: '04',
    title: 'Creative Engineering',
    description: 'ARGs, interactive art, terminal tools, game prototypes. Building what doesn\'t exist yet.',
  },
];

export default function CapabilitiesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section className="bg-[#0a0e1a] py-24 relative overflow-hidden">
      {/* Corner star */}
      <div className="absolute top-12 right-12 text-white/5 text-6xl">&#x2731;</div>

      <div ref={ref} className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-4 mb-16"
        >
          <span className="text-xs text-white/40 uppercase tracking-[0.3em]">What I Do</span>
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-white/10 text-xl">&#x2731;</span>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {capabilities.map((cap, i) => (
            <motion.div
              key={cap.number}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
              className="border-t border-white/10 py-10 px-6 group hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-start gap-6">
                <span className="text-sm text-white/20 font-display font-bold tabular-nums mt-1">
                  {cap.number}
                </span>
                <div>
                  <h3 className="text-xl md:text-2xl font-display font-bold text-white mb-3 group-hover:text-indigo-400 transition-colors">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-white/50 leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
