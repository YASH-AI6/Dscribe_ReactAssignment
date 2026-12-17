import { useEffect, useRef } from 'react';

/**
 * Calls `onScroll(scrollY)` at most once per frame while the page scrolls or resizes.
 * Callers write straight to DOM styles, so scrolling never triggers a React re-render.
 */
export function useScrollLinked(onScroll: (scrollY: number) => void) {
  const callback = useRef(onScroll);
  useEffect(() => {
    callback.current = onScroll;
  });

  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        callback.current(window.scrollY);
      });
    };

    callback.current(window.scrollY);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
}
