'use client';

interface TechStripProps {
  techs: string[];
}

export default function TechStrip({ techs }: TechStripProps) {
  if (techs.length === 0) return null;

  // Duplicate for seamless loop
  const items = [...techs, ...techs];

  return (
    <section className="py-6 overflow-hidden bg-card border-b border-edge-soft">
      <div className="animate-scroll-left flex whitespace-nowrap">
        {items.map((tech, i) => (
          <span
            key={`${tech}-${i}`}
            className="inline-flex items-center mx-8 text-sm text-muted/60 font-medium tracking-wider uppercase shrink-0"
          >
            <span className="text-showcase-accent/40 mr-4">&#x2731;</span>
            {tech}
          </span>
        ))}
      </div>
    </section>
  );
}
