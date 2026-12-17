import { useEffect, useState } from 'react';

const COUNT_UP_MS = 900;

/** Counts from 0 to `target` with an ease-out once `active` turns true. Jumps straight there under reduced motion. */
export function useCountUp(target: number, active: boolean, reducedMotion: boolean): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      setValue(target);
      return;
    }

    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / COUNT_UP_MS);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, active, reducedMotion]);

  return value;
}
