import type { PaymentFormErrors, PaymentFormValues } from '../types/payment';
import { detectCardType, getCardRule } from './cardType';
import { digitsOnly } from './formatters';
import {
  AMOUNT_MAX,
  AMOUNT_MAX_DECIMALS,
  CENTURY,
  EXPIRY_MAX_YEARS_AHEAD,
  MONTHS_IN_YEAR,
  NAME_MAX_LENGTH,
  NAME_MIN_LENGTH,
  NAME_PATTERN,
} from './constants';

/** A validator returns a friendly message, or undefined when the value is fine. */
type ValidationResult = string | undefined;

/** Standard Luhn checksum: double every second digit from the right. */
export function luhnCheck(digits: string): boolean {
  if (!/^\d+$/.test(digits)) return false;

  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

export function validateCardholderName(value: string): ValidationResult {
  const name = value.trim();
  if (!name) return 'Enter the name shown on the card';
  if (name.length < NAME_MIN_LENGTH) return `Name must be at least ${NAME_MIN_LENGTH} characters`;
  if (name.length > NAME_MAX_LENGTH) return `Name must be ${NAME_MAX_LENGTH} characters or fewer`;
  if (!NAME_PATTERN.test(name)) return 'Use letters, spaces, dots, apostrophes or hyphens only';
  return undefined;
}

export function validateCardNumber(value: string): ValidationResult {
  const digits = digitsOnly(value);
  if (!digits) return 'Enter your card number';

  const type = detectCardType(digits);
  if (type === 'unknown') return 'We accept Visa, Mastercard and American Express';

  const { length, label } = getCardRule(type);
  if (digits.length !== length) return `${label} numbers have ${length} digits`;
  if (!luhnCheck(digits)) return 'This card number looks incorrect';
  return undefined;
}

/** Cards stay valid through the last day of their expiry month. */
export function validateExpiry(value: string, now: Date = new Date()): ValidationResult {
  if (!value) return 'Enter the expiry date';

  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return 'Use the MM/YY format';

  const month = Number(match[1]);
  const year = CENTURY + Number(match[2]);
  if (month < 1 || month > MONTHS_IN_YEAR) return 'Month must be between 01 and 12';

  // Compare as "month index" numbers so year boundaries need no special case.
  const expiryIndex = year * MONTHS_IN_YEAR + (month - 1);
  const currentIndex = now.getFullYear() * MONTHS_IN_YEAR + now.getMonth();
  if (expiryIndex < currentIndex) return 'This card has expired';
  if (year > now.getFullYear() + EXPIRY_MAX_YEARS_AHEAD) return 'Check the expiry year';
  return undefined;
}

export function validateCvv(value: string, cardNumber: string): ValidationResult {
  const { cvvLength } = getCardRule(detectCardType(digitsOnly(cardNumber)));
  if (!value) return 'Enter the security code';
  if (!/^\d+$/.test(value) || value.length !== cvvLength) return `CVV must be ${cvvLength} digits`;
  return undefined;
}

const AMOUNT_PATTERN = new RegExp(`^\\d+(\\.\\d{1,${AMOUNT_MAX_DECIMALS}})?$`);

export function validateAmount(value: string): ValidationResult {
  if (!value) return 'Enter an amount';
  if (!AMOUNT_PATTERN.test(value)) return `Use a number with up to ${AMOUNT_MAX_DECIMALS} decimals`;

  const amount = Number(value);
  if (amount <= 0) return 'Amount must be more than 0';
  if (amount > AMOUNT_MAX) return 'Amount cannot be more than 10,00,000';
  return undefined;
}

/** Runs every field validator; only fields with a problem appear in the result. */
export function validatePaymentForm(
  values: PaymentFormValues,
  now: Date = new Date(),
): PaymentFormErrors {
  const errors: PaymentFormErrors = {
    cardholderName: validateCardholderName(values.cardholderName),
    cardNumber: validateCardNumber(values.cardNumber),
    expiry: validateExpiry(values.expiry, now),
    cvv: validateCvv(values.cvv, values.cardNumber),
    amount: validateAmount(values.amount),
  };

  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined),
  ) as PaymentFormErrors;
}

export const isFormValid = (errors: PaymentFormErrors): boolean => Object.keys(errors).length === 0;
