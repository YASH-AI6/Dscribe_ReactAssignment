import type { Transaction } from '../../types/payment';
import { formatCurrency, formatDateTime, maskCardNumber, shortTransactionId } from '../../utils/formatters';
import CardBadge from '../payment/CardBadge';
import StatusPill from './StatusPill';

interface TransactionItemProps {
  transaction: Transaction;
  onSelect: (transaction: Transaction) => void;
}

export default function TransactionItem({ transaction, onSelect }: TransactionItemProps) {
  const { id, amount, currency, status, updatedAt, cardType, last4 } = transaction;

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(transaction)}
        aria-label={`View details of payment ${shortTransactionId(id)}, ${formatCurrency(amount, currency)}`}
        className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 px-4 py-3.5 text-left transition-colors duration-200 hover:bg-bg sm:grid-cols-[1.2fr_1fr_auto_auto] sm:px-6"
      >
        <span className="min-w-0">
          <span className="block font-mono text-sm font-medium text-ink">{shortTransactionId(id)}</span>
          <span className="block text-xs text-muted">
            <time dateTime={updatedAt}>{formatDateTime(updatedAt)}</time>
          </span>
        </span>

        <span className="text-right font-semibold text-ink sm:order-3">{formatCurrency(amount, currency)}</span>

        <span className="flex items-center gap-2 text-sm text-muted sm:order-2">
          <CardBadge cardType={cardType} />
          <span className="font-mono">{maskCardNumber(last4)}</span>
        </span>

        <span className="justify-self-end sm:order-4">
          <StatusPill status={status} />
        </span>
      </button>
    </li>
  );
}
