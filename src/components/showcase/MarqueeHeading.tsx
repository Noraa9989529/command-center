'use client';

interface MarqueeHeadingProps {
  text: string;
  repeat?: number;
}

export default function MarqueeHeading({ text, repeat = 6 }: MarqueeHeadingProps) {
  const items = Array.from({ length: repeat }, (_, i) => i);
  // Duplicate for seamless loop
  const allItems = [...items, ...items];

  return (
    <div className="overflow-hidden py-8">
      <div className="animate-scroll-left flex whitespace-nowrap">
        {allItems.map((_, i) => (
          <span
            key={i}
            className="inline-flex items-center mx-4 text-3xl md:text-5xl font-display font-bold text-heading/10 shrink-0 uppercase tracking-tight"
          >
            {text}
            <span className="text-showcase-accent/20 mx-6 text-2xl">&#x2731;</span>
          </span>
        ))}
      </div>
    </div>
  );
}
