import type { CardType } from '../../types/payment';
import { getCardRule } from '../../utils/cardType';

interface CardBadgeProps {
  cardType: CardType;
  variant?: 'default' | 'onCard';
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

// On a card face the chip is always light, whatever the page theme.
const VARIANT_CLASSES = {
  default: 'border-line bg-bg text-ink',
  onCard: 'border-white/20 bg-white/90 text-[#111827]',
};

export default function CardBadge({ cardType, variant = 'default', className = '' }: CardBadgeProps) {
  if (cardType === 'unknown') return null;

  return (
    <span
      title={getCardRule(cardType).label}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <span aria-hidden="true" className={`size-2 rounded-full ${DOT_COLOR[cardType]}`} />
      {SHORT_LABEL[cardType]}
    </span>
  );
}
