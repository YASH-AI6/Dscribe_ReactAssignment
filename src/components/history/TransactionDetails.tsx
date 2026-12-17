import type { Transaction } from '../../types/payment';
import { getCardRule } from '../../utils/cardType';
import { formatCurrency, formatDateTime, maskCardNumber } from '../../utils/formatters';
import { MAX_ATTEMPTS } from '../../store/paymentSlice';
import Modal from '../ui/Modal';
import StatusPill from './StatusPill';

interface TransactionDetailsProps {
  transaction: Transaction;
  onClose: () => void;
}

export default function TransactionDetails({ transaction, onClose }: TransactionDetailsProps) {
  const rows: { label: string; value: string; mono?: boolean }[] = [
    { label: 'Transaction ID', value: transaction.id, mono: true },
    { label: 'Cardholder', value: transaction.cardholderName },
    { label: 'Card', value: `${getCardRule(transaction.cardType).label} ${maskCardNumber(transaction.last4)}` },
    { label: 'Attempts', value: `${transaction.attempts} of ${MAX_ATTEMPTS}` },
    { label: 'Created', value: formatDateTime(transaction.createdAt) },
    { label: 'Last updated', value: formatDateTime(transaction.updatedAt) },
  ];

  return (
    <Modal title="Transaction details" onClose={onClose}>
      <div className="mb-6 flex items-center justify-between gap-4 rounded-control bg-bg p-4">
        <p className="font-display text-2xl font-bold">
          {formatCurrency(transaction.amount, transaction.currency)}
        </p>
        <StatusPill status={transaction.status} />
      </div>

      {transaction.failureReason && (
        <p className="mb-6 rounded-control border border-error/25 bg-error/8 p-3 text-sm text-ink">
          <span className="font-semibold text-error">Reason: </span>
          {transaction.failureReason}
        </p>
      )}

      <dl className="divide-y divide-line text-sm">
        {rows.map(({ label, value, mono }) => (
          <div key={label} className="grid gap-1 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className={`break-all text-ink ${mono ? 'font-mono text-[13px]' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
