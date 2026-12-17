import { useEffect, useRef, useState } from 'react';
import { FIELD_IDS } from '../../hooks/usePaymentForm';
import { usePayment } from '../../hooks/usePayment';
import StatusScreen from '../status/StatusScreen';
import PaymentForm from './PaymentForm';

/** Ties the form to the payment lifecycle: form while idle, status screen otherwise. */
export default function Checkout() {
  const { payment, canRetry, announcement, pay, retry, startNewPayment } = usePayment();
  // Bumping the key remounts the form, which is the simplest way to clear every field.
  const [formKey, setFormKey] = useState(0);
  const shouldFocusForm = useRef(false);

  useEffect(() => {
    if (shouldFocusForm.current && payment.status === 'idle') {
      shouldFocusForm.current = false;
      document.getElementById(FIELD_IDS.cardholderName)?.focus();
    }
  }, [payment.status, formKey]);

  const handleNewPayment = () => {
    shouldFocusForm.current = true;
    startNewPayment();
    setFormKey((key) => key + 1);
  };

  const resultPanel =
    payment.status === 'idle' ? null : (
      <StatusScreen payment={payment} canRetry={canRetry} onRetry={retry} onNewPayment={handleNewPayment} />
    );

  return (
    <>
      {/* Always mounted, so screen readers reliably pick up each change. */}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
      <PaymentForm key={formKey} onSubmit={pay} notice={payment.offlineNotice} resultPanel={resultPanel} />
    </>
  );
}
