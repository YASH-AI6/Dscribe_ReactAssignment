import type { Ref } from 'react';
import type { PaymentSummary as Summary } from '../../store/paymentSlice';
import { formatCurrency } from '../../utils/formatters';
import Button from '../ui/Button';
import PaymentSummary from './PaymentSummary';
import StatusIcon from './StatusIcon';

interface SuccessViewProps {
  summary: Summary;
  transactionId: string;
  headingRef: Ref<HTMLHeadingElement>;
  onNewPayment: () => void;
}

export default function SuccessView({ summary, transactionId, headingRef, onNewPayment }: SuccessViewProps) {
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <StatusIcon tone="success" />
      <div className="space-y-1.5">
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-semibold focus:outline-none">
          Payment successful
        </h2>
        <p className="text-muted">
          {formatCurrency(summary.amount, summary.currency)} was paid. Keep the transaction ID for your records.
        </p>
      </div>
      <PaymentSummary summary={summary} transactionId={transactionId} />
      <Button onClick={onNewPayment} fullWidth>
        New payment
      </Button>
    </div>
  );
}
