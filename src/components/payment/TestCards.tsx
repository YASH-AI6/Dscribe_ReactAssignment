import type { CardType } from '../../types/payment';
import { getCardRule } from '../../utils/cardType';
import CardBadge from './CardBadge';

interface TestCardsProps {
  disabled?: boolean;
  onUse: (cardNumber: string) => void;
}

const TEST_CARDS: { type: CardType; number: string; note: string }[] = [
  { type: 'visa', number: '4242 4242 4242 4242', note: 'CVV: any 3 digits' },
  { type: 'mastercard', number: '5555 5555 5555 4444', note: 'CVV: any 3 digits' },
  { type: 'amex', number: '3782 822463 10005', note: 'CVV: any 4 digits' },
];

export default function TestCards({ disabled, onUse }: TestCardsProps) {
  return (
    <section aria-labelledby="test-cards-title" className="rounded-card border border-line bg-surface p-4 sm:p-5">
      <h3 id="test-cards-title" className="text-sm font-semibold text-ink">
        Test cards
      </h3>
      <p className="mt-1 text-sm text-muted">Use any future expiry date.</p>
      <ul className="mt-3 divide-y divide-line">
        {TEST_CARDS.map((card) => (
          <li key={card.number} className="flex items-center gap-3 py-2.5">
            {/* On narrow screens the badge moves into the note line to save width. */}
            <span className="hidden shrink-0 sm:block">
              <CardBadge cardType={card.type} className="w-[6.5rem]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-sm font-medium whitespace-nowrap text-ink">{card.number}</p>
              <p className="text-xs text-muted">
                <span className="sm:hidden">{getCardRule(card.type).label} · </span>
                {card.note}
              </p>
            </div>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onUse(card.number)}
              aria-label={`Use test card ${card.number}`}
              className="min-h-control shrink-0 rounded-control px-3 text-sm font-semibold text-accent transition-colors duration-200 hover:bg-accent/10 disabled:opacity-50"
            >
              Use
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
