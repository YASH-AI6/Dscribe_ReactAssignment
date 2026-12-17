// Core domain types shared across utils, services, store and UI.

export type CardType = 'visa' | 'mastercard' | 'amex' | 'unknown';

export type Currency = 'INR' | 'USD';

export type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed' | 'timeout';

/** What we send to the gateway. Lives in memory only — never persisted. */
export interface PaymentPayload {
  transactionId: string;
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: number;
  currency: Currency;
  attempt: number;
}

/** A history entry. Deliberately holds no card number, CVV or expiry. */
export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: Exclude<PaymentStatus, 'idle'>;
  attempts: number;
  createdAt: string;
  updatedAt: string;
  cardType: CardType;
  last4: string;
  cardholderName: string;
  failureReason?: string;
}

/** Raw form values as the user types them. */
export interface PaymentFormValues {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
  currency: Currency;
}

export type PaymentFormField = keyof PaymentFormValues;

export type PaymentFormErrors = Partial<Record<PaymentFormField, string>>;
