import { useEffect, useRef, useState } from 'react';

export const TYPE_STEP_MS = 28;

const commonPrefixLength = (a: string, b: string): number => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return i;
};

/**
 * Display-only typewriter. When the value jumps by several characters at once
 * (a test card was picked, or a number was pasted) it is revealed one character at a time.
 * Normal typing passes straight through. The real form value is never delayed.
 */
export function useTypedValue(value: string, animate: boolean): string {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const show = (next: string) => {
      shownRef.current = next;
      setShown(next);
    };

    let typed = commonPrefixLength(shownRef.current, value);
    if (!animate || value.length - typed <= 1) {
      show(value);
      return;
    }

    show(value.slice(0, typed));
    const timer = setInterval(() => {
      typed += 1;
      show(value.slice(0, typed));
      if (typed >= value.length) clearInterval(timer);
    }, TYPE_STEP_MS);
    return () => clearInterval(timer);
  }, [value, animate]);

  return shown;
}
