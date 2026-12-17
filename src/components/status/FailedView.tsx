import type { Ref } from 'react';
import type { FailureKind, PaymentSummary as Summary } from '../../store/paymentSlice';
import PaymentSummary from './PaymentSummary';
import RetryActions from './RetryActions';
import StatusIcon from './StatusIcon';

interface FailedViewProps {
  summary: Summary;
  transactionId: string;
  attempt: number;
  failureKind: FailureKind;
  message: string;
  canRetry: boolean;
  headingRef: Ref<HTMLHeadingElement>;
  onRetry: () => void;
  onNewPayment: () => void;
}

// A bank decline and a dropped connection need different wording: one is about the card, one isn't.
const COPY: Record<FailureKind, { title: string; lead: string }> = {
  gateway: { title: 'Payment failed', lead: 'The bank declined this payment:' },
  network: { title: 'Connection problem', lead: 'The payment did not go through.' },
};

export default function FailedView({
  summary,
  transactionId,
  attempt,
  failureKind,
  message,
  canRetry,
  headingRef,
  onRetry,
  onNewPayment,
}: FailedViewProps) {
  const copy = COPY[failureKind];

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <StatusIcon tone="error" />
      <div className="space-y-1.5">
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold focus:outline-none">
          {copy.title}
        </h2>
        <p className="text-muted">
          {copy.lead} <span className="font-semibold text-ink">{message}</span>
        </p>
      </div>
      <PaymentSummary summary={summary} transactionId={transactionId} />
      <RetryActions attempt={attempt} canRetry={canRetry} onRetry={onRetry} onNewPayment={onNewPayment} />
    </div>
  );
}
