import type { Ref } from 'react';
import type { PaymentSummary as Summary } from '../../store/paymentSlice';
import PaymentSummary from './PaymentSummary';
import RetryActions from './RetryActions';
import StatusIcon from './StatusIcon';

interface TimeoutViewProps {
  summary: Summary;
  transactionId: string;
  attempt: number;
  message: string;
  canRetry: boolean;
  headingRef: Ref<HTMLHeadingElement>;
  onRetry: () => void;
  onNewPayment: () => void;
}

export default function TimeoutView({
  summary,
  transactionId,
  attempt,
  message,
  canRetry,
  headingRef,
  onRetry,
  onNewPayment,
}: TimeoutViewProps) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <StatusIcon tone="warning" />
      <div className="space-y-1.5">
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold focus:outline-none">
          Payment timed out
        </h2>
        <p className="text-muted">{message}</p>
      </div>
      <PaymentSummary summary={summary} transactionId={transactionId} />
      <RetryActions attempt={attempt} canRetry={canRetry} onRetry={onRetry} onNewPayment={onNewPayment} />
    </div>
  );
}
