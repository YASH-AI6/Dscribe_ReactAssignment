import { useRef } from 'react';
import { useScrollLinked } from '../../hooks/useScrollLinked';

/** Thin "flow" gradient bar at the top of the page that fills as you scroll. */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useScrollLinked((scrollY) => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, scrollY / scrollable) : 0;
    if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
  });

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-linear-to-r from-flow-1 via-flow-2 to-flow-3"
    />
  );
}
