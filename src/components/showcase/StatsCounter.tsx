'use client';

import { useAnimatedCounter } from '@/hooks/useAnimatedCounter';

interface Stat {
  value: number;
  label: string;
  suffix?: string;
}

interface StatsCounterProps {
  stats: Stat[];
}

function AnimatedStat({ value, label, suffix }: Stat) {
  const { ref, count } = useAnimatedCounter(value);

  return (
    <div ref={ref} className="text-center">
      <div className="text-5xl md:text-7xl font-display font-bold text-white tabular-nums">
        {count}
        {suffix && <span className="text-indigo-400">{suffix}</span>}
      </div>
      <div className="text-sm text-white/50 mt-3 tracking-wide uppercase">{label}</div>
    </div>
  );
}

export default function StatsCounter({ stats }: StatsCounterProps) {
  return (
    <section className="bg-[#0a0e1a] py-24 relative overflow-hidden">
      {/* Decorative stars */}
      <div className="absolute top-8 left-[10%] text-white/5 text-4xl">&#x2731;</div>
      <div className="absolute bottom-8 right-[10%] text-white/5 text-4xl">&#x2731;</div>

      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {stats.map((stat) => (
            <AnimatedStat key={stat.label} {...stat} />
          ))}
        </div>
      </div>
    </section>
  );
}
