import type { ReactNode } from 'react';
import Reveal from './Reveal';

interface SectionHeadingProps {
  id: string;
  title: string;
  kicker?: string;
  lede?: string;
  /** Optional content on the right, e.g. a badge or a count. */
  aside?: ReactNode;
}

/** The same heading block for every page section, revealed on scroll. */
export default function SectionHeading({ id, title, kicker, lede, aside }: SectionHeadingProps) {
  return (
    <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-3">
      <div>
        {kicker && <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-accent uppercase">{kicker}</p>}
        <h2 id={id} className="max-w-[24ch] font-display text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        {lede && <p className="mt-2 max-w-[62ch] text-muted">{lede}</p>}
      </div>
      {aside}
    </Reveal>
  );
}
