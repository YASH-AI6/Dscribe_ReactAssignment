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

/** Every way a payment attempt can end, already translated for the UI. */
export type PaymentOutcome =
  | { kind: 'success'; processedAt: string }
  | { kind: 'failed'; reason: string }
  | { kind: 'timeout'; message: string }
  | { kind: 'network'; message: string };

/** A bank decline vs. a connection problem: the UI words them differently. */
export type FailureKind = 'gateway' | 'network';

/** Safe-to-show details of the current payment. No card number, CVV or expiry. */
export interface PaymentSummary {
  amount: number;
  currency: Currency;
  cardType: CardType;
  last4: string;
  cardholderName: string;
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
