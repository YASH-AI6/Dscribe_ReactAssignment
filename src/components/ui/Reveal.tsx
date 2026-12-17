import type { ReactNode } from 'react';
import { useInView } from '../../hooks/useInView';

interface RevealProps {
  children: ReactNode;
  /** Stagger siblings by giving each a small delay. */
  delayMs?: number;
  className?: string;
}

/** Fades and lifts its content in the first time it scrolls into view. */
export default function Reveal({ children, delayMs = 0, className = '' }: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div
      ref={ref}
      data-revealed={inView}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal ${className}`}
    >
      {children}
    </div>
  );
}
