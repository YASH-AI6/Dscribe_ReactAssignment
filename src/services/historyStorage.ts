import type { CardType, Currency, Transaction } from '../types/payment';
import { MESSAGES } from '../utils/errors';
import { readJSON, writeJSON } from '../utils/storage';

export const HISTORY_STORAGE_KEY = 'dflow:history';
export const MAX_HISTORY_ITEMS = 50;

const CARD_TYPES: readonly CardType[] = ['visa', 'mastercard', 'amex', 'unknown'];
const CURRENCIES: readonly Currency[] = ['INR', 'USD'];
const STATUSES: readonly Transaction['status'][] = ['processing', 'success', 'failed', 'timeout'];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const includes = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === 'string' && (list as readonly string[]).includes(value);

/**
 * Rebuilds a Transaction from untrusted storage, copying only the fields we know.
 * Anything that doesn't fit (or any extra field someone slipped in) is dropped.
 */
function toTransaction(value: unknown): Transaction | null {
  if (!isRecord(value)) return null;
  const { id, amount, currency, status, attempts, createdAt, updatedAt, cardType, last4, cardholderName, failureReason } =
    value;

  if (
    typeof id !== 'string' ||
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    !includes(CURRENCIES, currency) ||
    !includes(STATUSES, status) ||
    typeof attempts !== 'number' ||
    typeof createdAt !== 'string' ||
    typeof updatedAt !== 'string' ||
    !includes(CARD_TYPES, cardType) ||
    typeof last4 !== 'string' ||
    !/^\d{4}$/.test(last4) ||
    typeof cardholderName !== 'string'
  ) {
    return null;
  }

  const transaction: Transaction = {
    id,
    amount,
    currency,
    status,
    attempts,
    createdAt,
    updatedAt,
    cardType,
    last4,
    cardholderName,
  };
  if (typeof failureReason === 'string') transaction.failureReason = failureReason;
  return transaction;
}

/**
 * A payment still "processing" in storage means the page was closed or refreshed
 * mid-request. We can't know the outcome, so it's honestly marked as timed out.
 */
function recoverInterrupted(transaction: Transaction): Transaction {
  return transaction.status === 'processing'
    ? { ...transaction, status: 'timeout', failureReason: MESSAGES.interrupted }
    : transaction;
}

export function loadHistory(): Transaction[] {
  const raw = readJSON(HISTORY_STORAGE_KEY);
  if (!Array.isArray(raw)) return [];

  const seen = new Set<string>();
  const items: Transaction[] = [];
  for (const entry of raw) {
    const transaction = toTransaction(entry);
    if (!transaction || seen.has(transaction.id)) continue;
    seen.add(transaction.id);
    items.push(recoverInterrupted(transaction));
  }
  return items.slice(0, MAX_HISTORY_ITEMS);
}

export const saveHistory = (items: Transaction[]): boolean => writeJSON(HISTORY_STORAGE_KEY, items);
