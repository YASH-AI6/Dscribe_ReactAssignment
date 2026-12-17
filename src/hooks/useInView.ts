import { useEffect, useRef, useState } from 'react';

/**
 * True once the element has scrolled into view (and stays true).
 * Where IntersectionObserver is missing, content is simply shown.
 */
export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || inView) return;
    // Already on screen at mount (or no observer support): show it right away,
    // so visible content never waits on an observer callback.
    const alreadyVisible = element.getBoundingClientRect().top < window.innerHeight;
    if (alreadyVisible || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [inView, threshold]);

  return { ref, inView };
}
