import { useEffect, useRef } from 'react';
import type { PaymentState } from '../../store/paymentSlice';
import { MESSAGES } from '../../utils/errors';
import FailedView from './FailedView';
import ProcessingView from './ProcessingView';
import SuccessView from './SuccessView';
import TimeoutView from './TimeoutView';

interface StatusScreenProps {
  payment: PaymentState;
  canRetry: boolean;
  onRetry: () => void;
  onNewPayment: () => void;
}

/** Picks the right view for the current status and moves focus to its heading. */
export default function StatusScreen({ payment, canRetry, onRetry, onNewPayment }: StatusScreenProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { status, attempt, summary, transactionId } = payment;

  // Every status change (and every new attempt) lands keyboard and screen-reader users on the headline.
  useEffect(() => {
    headingRef.current?.focus();
  }, [status, attempt]);

  if (status === 'idle' || !summary || !transactionId) return null;

  const common = { summary, transactionId, headingRef };
  const retryProps = { attempt, canRetry, onRetry, onNewPayment };

  return (
    <section
      aria-label="Payment status"
      className="animate-rise rounded-card border border-line bg-surface p-6 shadow-sm sm:p-10"
    >
      {status === 'processing' && <ProcessingView key={attempt} {...common} attempt={attempt} />}
      {status === 'success' && <SuccessView {...common} onNewPayment={onNewPayment} />}
      {status === 'failed' && (
        <FailedView
          {...common}
          {...retryProps}
          failureKind={payment.failureKind ?? 'gateway'}
          message={payment.failureMessage ?? MESSAGES.unexpected}
        />
      )}
      {status === 'timeout' && (
        <TimeoutView {...common} {...retryProps} message={payment.failureMessage ?? MESSAGES.timeout} />
      )}
    </section>
  );
}
