'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/hooks/useStore';
import HeroSection from '@/components/showcase/HeroSection';
import StatsCounter from '@/components/showcase/StatsCounter';
import TechStrip from '@/components/showcase/TechStrip';
import MissionStatement from '@/components/showcase/MissionStatement';
import CapabilitiesSection from '@/components/showcase/CapabilitiesSection';
import FilterBar from '@/components/showcase/FilterBar';
import ProjectShowcase from '@/components/showcase/ProjectShowcase';
import FooterCTA from '@/components/showcase/FooterCTA';

export default function ShowcasePage() {
  const { state, isLoaded } = useStore();
  const [filter, setFilter] = useState<string>('all');

  if (!isLoaded || !state) {
    return (
      <div className="min-h-screen bg-card flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-showcase-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const showcased = state.projects.filter((p) => p.showcased);
  const categories = [...new Set(showcased.map((p) => p.category))];
  const filtered = filter === 'all' ? showcased : showcased.filter((p) => p.category === filter);

  const allTechs = [...new Set(showcased.flatMap((p) => p.techStack))];
  const totalHardware = [...new Set(showcased.flatMap((p) => p.hardware))].length;

  const stats = [
    { value: showcased.length, label: 'Featured Builds' },
    { value: allTechs.length, label: 'Technologies' },
    ...(totalHardware > 0 ? [{ value: totalHardware, label: 'Hardware Components' }] : []),
    { value: categories.length, label: 'Categories' },
  ];

  return (
    <div className="min-h-screen bg-card text-heading">
      {/* Back button */}
      <Link
        href="/"
        className="fixed top-4 left-4 z-50 px-3 py-1.5 text-xs text-muted hover:text-body transition-colors rounded-lg hover:bg-hover-bg backdrop-blur-sm"
      >
        &larr; Dashboard
      </Link>

      <HeroSection />
      <StatsCounter stats={stats} />
      <FilterBar
        categories={categories}
        activeFilter={filter}
        onFilterChange={setFilter}
      />
      <ProjectShowcase projects={filtered} />
      <TechStrip techs={allTechs} />
      <MissionStatement />
      <CapabilitiesSection />
      <FooterCTA />
    </div>
  );
}
