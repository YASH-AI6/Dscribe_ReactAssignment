import { MAX_ATTEMPTS } from '../../store/paymentSlice';
import { MESSAGES } from '../../utils/errors';
import Button from '../ui/Button';

interface RetryActionsProps {
  attempt: number;
  canRetry: boolean;
  onRetry: () => void;
  onNewPayment: () => void;
}

/** Shared by Failed and Timeout: attempt counter, Retry (until the limit) and New payment. */
export default function RetryActions({ attempt, canRetry, onRetry, onNewPayment }: RetryActionsProps) {
  return (
    <div className="w-full space-y-4">
      <p className="text-sm font-medium text-muted">
        Attempt {attempt} of {MAX_ATTEMPTS}
      </p>

      {!canRetry && (
        <p role="alert" className="rounded-control border border-error/30 bg-error/8 p-3 text-sm font-medium text-error">
          {MESSAGES.finalFailure}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={onRetry} disabled={!canRetry} fullWidth>
          Retry payment
        </Button>
        <Button variant="secondary" onClick={onNewPayment} fullWidth>
          New payment
        </Button>
      </div>
    </div>
  );
}
