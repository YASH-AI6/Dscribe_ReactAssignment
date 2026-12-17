import type { Transaction } from '../../types/payment';

type HistoryStatus = Transaction['status'];

const STATUS_STYLE: Record<HistoryStatus, { label: string; className: string; icon: string }> = {
  success: { label: 'Successful', className: 'bg-success/10 text-success', icon: 'M4.5 10.5l3.5 3.5 7.5-8' },
  failed: { label: 'Failed', className: 'bg-error/10 text-error', icon: 'M6 6l8 8M14 6l-8 8' },
  timeout: { label: 'Timed out', className: 'bg-warning/10 text-warning-ink', icon: 'M10 6v4.5l2.5 1.5' },
  processing: { label: 'Processing', className: 'bg-accent/10 text-accent', icon: 'M10 4v3M10 13v3M4 10h3M13 10h3' },
};

/** Icon + word, so the status is readable without relying on colour. */
export default function StatusPill({ status }: { status: HistoryStatus }) {
  const { label, className, icon } = STATUS_STYLE[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {status === 'timeout' && <circle cx="10" cy="10" r="6.5" />}
        <path d={icon} />
      </svg>
      {label}
    </span>
  );
}
