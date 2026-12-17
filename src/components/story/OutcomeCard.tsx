import { useCountUp } from '../../hooks/useCountUp';

export type OutcomeTone = 'success' | 'error' | 'warning';

interface OutcomeCardProps {
  tone: OutcomeTone;
  title: string;
  percent: number;
  description: string;
  active: boolean;
  reducedMotion: boolean;
}

const TONE: Record<OutcomeTone, { icon: string; badge: string; bar: string }> = {
  success: { icon: 'M2 7.5l3.2 3.2L12 4', badge: 'bg-success/15 text-success', bar: 'bg-success' },
  error: { icon: 'M3.5 3.5l7 7M10.5 3.5l-7 7', badge: 'bg-error/15 text-error', bar: 'bg-error' },
  warning: { icon: 'M7 4.2V7l2 1.4', badge: 'bg-warning/15 text-warning-ink', bar: 'bg-warning' },
};

/** One gateway outcome: its share counts up and its bar fills when the card scrolls in. */
export default function OutcomeCard({ tone, title, percent, description, active, reducedMotion }: OutcomeCardProps) {
  const shown = useCountUp(percent, active, reducedMotion);
  const style = TONE[tone];

  return (
    <article className="h-full rounded-card border border-line bg-surface p-5 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/10">
      <h3 className="flex items-center gap-2.5 font-display text-[15px] font-semibold">
        <span aria-hidden="true" className={`grid size-7 place-items-center rounded-lg ${style.badge}`}>
          <svg viewBox="0 0 14 14" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {tone === 'warning' && <circle cx="7" cy="7" r="5.2" strokeWidth="1.8" />}
            <path d={style.icon} />
          </svg>
        </span>
        {title}
      </h3>

      {/* The animated number is decorative; screen readers get the final figure once. */}
      <p className="mt-4 font-mono text-[28px] font-medium tracking-tight tabular-nums">
        <span aria-hidden="true">{shown}%</span>
        <span className="sr-only">{percent}% of payments</span>
      </p>
      <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <div
          className={`h-full origin-left rounded-full transition-transform duration-[900ms] ease-out ${style.bar}`}
          style={{ transform: `scaleX(${active ? percent / 100 : 0})` }}
        />
      </div>
      <p className="mt-3 text-sm text-muted">{description}</p>
    </article>
  );
}
