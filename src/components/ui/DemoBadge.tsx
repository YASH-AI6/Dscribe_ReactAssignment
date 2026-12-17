/** The "this is not real money" reminder. Shown in the hero and next to the checkout. */
export default function DemoBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-sm font-medium text-warning-ink ${className}`}
    >
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-warning" />
      Demo mode, no real money is charged
    </span>
  );
}
