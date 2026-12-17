import type { CardType, Currency } from '../types/payment';
import { detectCardType, getCardRule } from './cardType';
import { AMOUNT_MAX_DECIMALS, EXPIRY_DIGITS, LAST4_LENGTH } from './constants';

export const digitsOnly = (value: string): string => value.replace(/\D/g, '');

/** "4242424242424242" -> "4242 4242 4242 4242"; Amex gets 4-6-5. Extra digits are dropped. */
export function formatCardNumber(raw: string): string {
  const digits = digitsOnly(raw);
  const rule = getCardRule(detectCardType(digits));
  const trimmed = digits.slice(0, rule.length);

  const parts: string[] = [];
  let cursor = 0;
  for (const size of rule.groups) {
    if (cursor >= trimmed.length) break;
    parts.push(trimmed.slice(cursor, cursor + size));
    cursor += size;
  }
  return parts.join(' ');
}

export interface PreviewGroup {
  text: string;
  /** False while the group is still partly dots, so the card face can dim it. */
  complete: boolean;
}

/** Card-face version: typed digits, then dots for the rest, in the brand's grouping. */
export function previewGroups(raw: string): PreviewGroup[] {
  const digits = digitsOnly(raw);
  const { groups } = getCardRule(detectCardType(digits));

  let cursor = 0;
  return groups.map((size) => {
    const part = digits.slice(cursor, cursor + size);
    cursor += size;
    return { text: part.padEnd(size, '•'), complete: part.length === size };
  });
}

/**
 * Turns typing into MM/YY. A leading 2-9 can only be a single-digit month, so "4" becomes "04".
 * The slash only appears once the year starts, which keeps backspacing natural.
 */
export function formatExpiry(raw: string): string {
  let digits = digitsOnly(raw);
  if (/^[2-9]/.test(digits)) digits = `0${digits}`;
  digits = digits.slice(0, EXPIRY_DIGITS);

  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export const formatCvv = (raw: string, cardType: CardType): string =>
  digitsOnly(raw).slice(0, getCardRule(cardType).cvvLength);

/** Keeps the amount field to digits plus one dot with at most two decimals. */
export function sanitizeAmountInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const [whole = '', ...rest] = cleaned.split('.');
  if (rest.length === 0) return whole;
  return `${whole}.${rest.join('').slice(0, AMOUNT_MAX_DECIMALS)}`;
}

const CURRENCY_LOCALE: Record<Currency, string> = {
  INR: 'en-IN',
  USD: 'en-US',
};

/** 150000, "INR" -> "₹1,50,000.00" (Indian grouping for rupees). */
export const formatCurrency = (amount: number, currency: Currency): string =>
  new Intl.NumberFormat(CURRENCY_LOCALE[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: AMOUNT_MAX_DECIMALS,
    maximumFractionDigits: AMOUNT_MAX_DECIMALS,
  }).format(amount);

export const getLast4 = (cardNumber: string): string => digitsOnly(cardNumber).slice(-LAST4_LENGTH);

export const maskCardNumber = (last4: string): string => `•••• ${last4}`;

export const formatDateTime = (iso: string): string =>
  new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

/** Short form for tight spaces: "3f2a9c1e-…-77ab" -> "3F2A9C1E". */
export const shortTransactionId = (id: string): string => id.slice(0, 8).toUpperCase();
