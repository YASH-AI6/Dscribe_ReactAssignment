import type { CardType } from '../../types/payment';
import { getCardRule } from '../../utils/cardType';

interface CardBadgeProps {
  cardType: CardType;
  className?: string;
}

// Our own neutral brand chips: a coloured dot plus the name, not the real logos.
const DOT_COLOR: Record<Exclude<CardType, 'unknown'>, string> = {
  visa: 'bg-[#1E40AF]',
  mastercard: 'bg-[#EA580C]',
  amex: 'bg-[#0E7490]',
};

const SHORT_LABEL: Record<Exclude<CardType, 'unknown'>, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'Amex',
};

export default function CardBadge({ cardType, className = '' }: CardBadgeProps) {
  if (cardType === 'unknown') return null;

  return (
    <span
      title={getCardRule(cardType).label}
      className={`inline-flex items-center gap-1.5 rounded-md border border-line bg-bg px-2 py-1 text-xs font-semibold text-ink ${className}`}
    >
      <span aria-hidden="true" className={`size-2 rounded-full ${DOT_COLOR[cardType]}`} />
      {SHORT_LABEL[cardType]}
    </span>
  );
}
