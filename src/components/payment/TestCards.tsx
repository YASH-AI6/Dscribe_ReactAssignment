import type { CardType } from '../../types/payment';
import { getCardRule } from '../../utils/cardType';
import CardBadge from './CardBadge';

interface TestCardsProps {
  /** The formatted card number currently in the form, to mark the picked card. */
  selectedNumber: string;
  disabled?: boolean;
  onUse: (cardNumber: string) => void;
}

const TEST_CARDS: { type: CardType; number: string }[] = [
  { type: 'visa', number: '4242 4242 4242 4242' },
  { type: 'mastercard', number: '5555 5555 5555 4444' },
  { type: 'amex', number: '3782 822463 10005' },
];

/** Pickable test cards: one press fills the card number, and the preview types it out. */
export default function TestCards({ selectedNumber, disabled, onUse }: TestCardsProps) {
  return (
    <section aria-labelledby="test-cards-title" className="rounded-card border border-line bg-surface p-4 sm:p-5">
      <h3 id="test-cards-title" className="text-sm font-semibold text-ink">
        Test cards
      </h3>
      <p className="mt-1 text-sm text-muted">Pick one, then use any future expiry date.</p>

      <ul className="mt-3 grid gap-2.5">
        {TEST_CARDS.map((card) => {
          const rule = getCardRule(card.type);
          const isSelected = selectedNumber === card.number;
          return (
            <li key={card.number}>
              <button
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                aria-label={`Use test card ${card.number} (${rule.label})`}
                onClick={() => onUse(card.number)}
                className={[
                  'sweep relative flex min-h-control w-full items-center gap-3 overflow-hidden rounded-[14px] border bg-surface px-3.5 py-3 text-left',
                  'transition-[transform,box-shadow,border-color] duration-200 ease-out',
                  'hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg hover:shadow-accent/10',
                  'disabled:pointer-events-none disabled:opacity-50',
                  isSelected ? 'border-accent shadow-md shadow-accent/15' : 'border-line',
                ].join(' ')}
              >
                <span className="hidden shrink-0 sm:block">
                  <CardBadge cardType={card.type} className="w-[6.5rem]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{rule.label}</span>
                  <span className="block font-mono text-[13px] whitespace-nowrap text-muted">{card.number}</span>
                </span>
                <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-muted">
                  CVV {rule.cvvLength}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
