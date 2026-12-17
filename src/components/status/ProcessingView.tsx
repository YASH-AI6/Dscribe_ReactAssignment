import { useEffect, useState, type Ref } from 'react';
import type { PaymentSummary } from '../../store/paymentSlice';
import { MAX_ATTEMPTS } from '../../store/paymentSlice';
import { SLOW_NOTICE_DELAY_MS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

interface ProcessingViewProps {
  summary: PaymentSummary;
  attempt: number;
  headingRef: Ref<HTMLHeadingElement>;
}

export default function ProcessingView({ summary, attempt, headingRef }: ProcessingViewProps) {
  const [isSlow, setIsSlow] = useState(false);

  // Reassure the user if the bank is slow. StatusScreen remounts us per attempt, so this resets.
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_NOTICE_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div aria-hidden="true" className="relative size-16">
        <div className="absolute inset-0 rounded-full border-4 border-accent/15" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-accent" />
      </div>

      <div className="space-y-1.5">
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold focus:outline-none">
          Processing your payment
        </h2>
        <p className="text-muted">
          Securely sending {formatCurrency(summary.amount, summary.currency)} to the bank. Please don&apos;t close this page.
        </p>
      </div>

      <p className="text-sm font-medium text-muted">
        Attempt {attempt} of {MAX_ATTEMPTS}
      </p>

      {isSlow && (
        <p className="animate-rise rounded-control border border-warning/30 bg-warning/10 px-4 py-2.5 text-sm font-medium text-warning-ink">
          This is taking longer than usual. Hang tight…
        </p>
      )}
    </div>
  );
}
