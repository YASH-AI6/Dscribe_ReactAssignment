import { useCallback, useMemo, useState, type FormEvent } from 'react';
import type {
  CardType,
  Currency,
  PaymentFormErrors,
  PaymentFormField,
  PaymentFormValues,
} from '../types/payment';
import { detectCardType, getCardRule } from '../utils/cardType';
import {
  digitsOnly,
  formatCardNumber,
  formatCurrency,
  formatCvv,
  formatExpiry,
  sanitizeAmountInput,
} from '../utils/formatters';
import { isFormValid, validateAmount, validatePaymentForm } from '../utils/validation';

const INITIAL_FORM_VALUES: PaymentFormValues = {
  cardholderName: '',
  cardNumber: '',
  expiry: '',
  cvv: '',
  amount: '',
  currency: 'INR',
};

/** DOM ids for each control, so we can move focus to the first problem field. */
export const FIELD_IDS: Record<PaymentFormField, string> = {
  cardholderName: 'pay-name',
  cardNumber: 'pay-card-number',
  expiry: 'pay-expiry',
  cvv: 'pay-cvv',
  amount: 'pay-amount',
  currency: 'pay-currency-INR',
};

const FIELD_ORDER: PaymentFormField[] = ['cardholderName', 'cardNumber', 'expiry', 'cvv', 'amount'];

type TouchedFields = Partial<Record<PaymentFormField, boolean>>;
type TextField = Exclude<PaymentFormField, 'currency'>;

/** Applies the right formatter for the field that changed. Kept pure so it is easy to reason about. */
function applyInput(prev: PaymentFormValues, field: TextField, raw: string): PaymentFormValues {
  switch (field) {
    case 'cardNumber': {
      const cardNumber = formatCardNumber(raw);
      // Switching between Amex and others changes the CVV length, so trim it to fit.
      const cvv = formatCvv(prev.cvv, detectCardType(digitsOnly(cardNumber)));
      return { ...prev, cardNumber, cvv };
    }
    case 'expiry':
      return { ...prev, expiry: formatExpiry(raw) };
    case 'cvv':
      return { ...prev, cvv: formatCvv(raw, detectCardType(digitsOnly(prev.cardNumber))) };
    case 'amount':
      return { ...prev, amount: sanitizeAmountInput(raw) };
    case 'cardholderName':
      return { ...prev, cardholderName: raw };
  }
}

interface UsePaymentFormOptions {
  onValidSubmit: (values: PaymentFormValues) => void;
}

export function usePaymentForm({ onValidSubmit }: UsePaymentFormOptions) {
  const [values, setValues] = useState<PaymentFormValues>(INITIAL_FORM_VALUES);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [isCvvFocused, setCvvFocused] = useState(false);

  const cardType: CardType = useMemo(
    () => detectCardType(digitsOnly(values.cardNumber)),
    [values.cardNumber],
  );
  const cvvLength = getCardRule(cardType).cvvLength;
  const allErrors = useMemo(() => validatePaymentForm(values), [values]);
  const isValid = isFormValid(allErrors);

  // "Pay ₹499.00" once the amount is valid, plain "Pay" until then.
  const payLabel = validateAmount(values.amount)
    ? 'Pay'
    : `Pay ${formatCurrency(Number(values.amount), values.currency)}`;

  // Only show an error after the user has left the field once; from then on it updates live.
  const errors: PaymentFormErrors = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(allErrors).filter(([field]) => touched[field as PaymentFormField]),
      ),
    [allErrors, touched],
  );

  const setField = useCallback((field: TextField, raw: string) => {
    setValues((prev) => applyInput(prev, field, raw));
  }, []);

  const setCurrency = useCallback((currency: Currency) => {
    setValues((prev) => ({ ...prev, currency }));
  }, []);

  const markTouched = useCallback((field: PaymentFormField) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }, []);

  const fillTestCard = useCallback((cardNumber: string) => {
    setField('cardNumber', cardNumber);
    markTouched('cardNumber');
  }, [setField, markTouched]);

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isValid) {
        onValidSubmit(values);
        return;
      }
      // Enter can still submit an incomplete form: reveal every error and jump to the first one.
      setTouched(Object.fromEntries(FIELD_ORDER.map((field) => [field, true])));
      const firstInvalid = FIELD_ORDER.find((field) => allErrors[field]);
      if (firstInvalid) document.getElementById(FIELD_IDS[firstInvalid])?.focus();
    },
    [isValid, values, allErrors, onValidSubmit],
  );

  const reset = useCallback(() => {
    setValues(INITIAL_FORM_VALUES);
    setTouched({});
    setCvvFocused(false);
  }, []);

  return {
    values,
    errors,
    cardType,
    cvvLength,
    isValid,
    payLabel,
    isCvvFocused,
    setCvvFocused,
    setField,
    setCurrency,
    markTouched,
    fillTestCard,
    handleSubmit,
    reset,
  };
}

export type PaymentFormState = ReturnType<typeof usePaymentForm>;
