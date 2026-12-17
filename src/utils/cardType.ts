import type { CardType } from '../types/payment';

export interface CardRule {
  label: string;
  length: number;
  /** How the digits are grouped on screen, e.g. Amex is 4-6-5. */
  groups: readonly number[];
  cvvLength: number;
}

export const CARD_RULES: Record<Exclude<CardType, 'unknown'>, CardRule> = {
  visa: { label: 'Visa', length: 16, groups: [4, 4, 4, 4], cvvLength: 3 },
  mastercard: { label: 'Mastercard', length: 16, groups: [4, 4, 4, 4], cvvLength: 3 },
  amex: { label: 'American Express', length: 15, groups: [4, 6, 5], cvvLength: 4 },
};

/** Used while the brand is still unknown, so typing never feels blocked. */
export const FALLBACK_RULE: CardRule = {
  label: 'Card',
  length: 16,
  groups: [4, 4, 4, 4],
  cvvLength: 3,
};

// Mastercard's newer 2-series range: 2221 to 2720.
const MC_2_SERIES_MIN = 2221;
const MC_2_SERIES_MAX = 2720;

/** Detects the brand from the leading digits. Expects digits only. */
export function detectCardType(digits: string): CardType {
  if (/^4/.test(digits)) return 'visa';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^5[1-5]/.test(digits)) return 'mastercard';

  if (digits.length >= 4) {
    const prefix = Number(digits.slice(0, 4));
    if (prefix >= MC_2_SERIES_MIN && prefix <= MC_2_SERIES_MAX) return 'mastercard';
  }
  return 'unknown';
}

export const getCardRule = (type: CardType): CardRule =>
  type === 'unknown' ? FALLBACK_RULE : CARD_RULES[type];
