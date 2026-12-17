import { useState } from 'react';
import type { Transaction } from '../../types/payment';
import { useAppSelector } from '../../store/hooks';
import { selectHistory } from '../../store/historySlice';
import TransactionDetails from './TransactionDetails';
import TransactionItem from './TransactionItem';

export default function TransactionHistory() {
  const items = useAppSelector(selectHistory);
  // Store only the ID, so the open dialog shows live updates (e.g. a retry finishing).
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId);

  return (
    <section id="history" aria-labelledby="history-title" className="mt-20 scroll-mt-6">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id="history-title" className="font-display text-2xl font-semibold">
          Transaction history
        </h2>
        {items.length > 0 && (
          <p className="text-sm text-muted">
            {items.length} {items.length === 1 ? 'payment' : 'payments'}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-medium text-ink">No payments yet</p>
          <p className="mt-1 text-sm text-muted">Your payments will appear here, even after a refresh.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-sm">
          {items.map((item) => (
            <TransactionItem key={item.id} transaction={item} onSelect={(t: Transaction) => setSelectedId(t.id)} />
          ))}
        </ul>
      )}

      {selected && <TransactionDetails transaction={selected} onClose={() => setSelectedId(null)} />}
    </section>
  );
}
