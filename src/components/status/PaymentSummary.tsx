import type { PaymentSummary as Summary } from '../../store/paymentSlice';
import { getCardRule } from '../../utils/cardType';
import { formatCurrency, maskCardNumber } from '../../utils/formatters';

interface PaymentSummaryProps {
  summary: Summary;
  transactionId: string;
}

/** The facts every result screen repeats: amount, card and the transaction reference. */
export default function PaymentSummary({ summary, transactionId }: PaymentSummaryProps) {
  return (
    <dl className="grid w-full gap-3 rounded-control border border-line bg-bg p-4 text-left text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
      <dt className="text-muted">Amount</dt>
      <dd className="font-semibold text-ink">{formatCurrency(summary.amount, summary.currency)}</dd>

      <dt className="text-muted">Card</dt>
      <dd className="text-ink">
        {getCardRule(summary.cardType).label} <span className="font-mono">{maskCardNumber(summary.last4)}</span>
      </dd>

      <dt className="text-muted">Transaction ID</dt>
      <dd className="font-mono text-[13px] break-all text-ink">{transactionId}</dd>
    </dl>
  );
}
