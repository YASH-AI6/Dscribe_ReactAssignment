import { useId } from 'react';

/** Dflow mark: two stacked "flow" waves in a rounded tile, plus the wordmark. */
export default function Logo() {
  // The logo appears twice on the page, so each copy needs its own gradient id.
  const gradientId = useId();

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 shrink-0">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#6366F1" />
            <stop offset="1" stopColor="#4338CA" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
        <path d="M7 19c4-6 8-6 12 0s6 4 6 0" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M7 13c4-6 8-6 12 0" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight text-ink">dflow</span>
    </span>
  );
}
