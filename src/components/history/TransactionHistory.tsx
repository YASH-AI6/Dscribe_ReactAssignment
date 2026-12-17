import { useState } from 'react';
import { useAppSelector } from '../../store/hooks';
import { selectHistory } from '../../store/historySlice';
import SectionHeading from '../ui/SectionHeading';
import TransactionDetails from './TransactionDetails';
import TransactionItem from './TransactionItem';

export default function TransactionHistory() {
  const items = useAppSelector(selectHistory);
  // Keep only the ID, so an open dialog shows live updates (e.g. a retry finishing).
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId);
  const countLabel = `${items.length} ${items.length === 1 ? 'payment' : 'payments'}`;

  return (
    <section id="history" aria-labelledby="history-title" className="scroll-mt-6">
      <SectionHeading
        id="history-title"
        title="Transaction history"
        aside={items.length > 0 && <p className="text-sm text-muted">{countLabel}</p>}
      />

      {items.length === 0 ? (
        <div className="rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
          <p className="font-medium text-ink">No payments yet</p>
          <p className="mt-1 text-sm text-muted">Your payments will appear here, even after a refresh.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface shadow-sm">
          {items.map((item) => (
            <TransactionItem key={item.id} transaction={item} onSelect={(t) => setSelectedId(t.id)} />
          ))}
        </ul>
      )}

      {selected && <TransactionDetails transaction={selected} onClose={() => setSelectedId(null)} />}
    </section>
  );
}
