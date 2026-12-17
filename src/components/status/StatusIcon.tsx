type StatusTone = 'success' | 'error' | 'warning';

interface StatusIconProps {
  tone: StatusTone;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'bg-success/12 text-success ring-success/25',
  error: 'bg-error/12 text-error ring-error/25',
  warning: 'bg-warning/12 text-warning ring-warning/25',
};

/**
 * Round status badge. Each outcome has its own shape and its own motion:
 * the tick draws itself, the cross gives one firm shake, the clock ring sweeps around.
 * So the status never relies on colour alone.
 */
export default function StatusIcon({ tone }: StatusIconProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex size-16 animate-pop items-center justify-center rounded-full ring-8 ${TONE_CLASSES[tone]}`}
    >
      <svg
        viewBox="0 0 24 24"
        className={`size-8 ${tone === 'error' ? 'animate-shake' : ''}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {tone === 'success' && (
          <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} className="animate-draw" />
        )}
        {tone === 'error' && <path d="M7 7l10 10M17 7L7 17" />}
        {tone === 'warning' && (
          <>
            <circle cx="12" cy="12" r="8.5" pathLength={1} strokeDasharray={1} className="origin-center -rotate-90 animate-draw [transform-box:fill-box]" />
            <path d="M12 7.5V12l3 2" />
          </>
        )}
      </svg>
    </div>
  );
}
