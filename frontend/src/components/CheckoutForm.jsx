import React, { useState } from 'react';
import {
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';

const CheckoutForm = ({ paymentIntentId, paymentId, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [message, setMessage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setMessage(null);

    // Confirm payment with Stripe
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/success`,
      },
      redirect: 'if_required'
    });

    if (error) {
      // Payment failed
      setMessage({ type: 'error', text: error.message });
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Payment successful - update backend
      try {
        const response = await fetch('http://localhost:5000/api/confirm-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paymentIntentId })
        });

        const data = await response.json();

        if (data.canDownload) {
          onSuccess(paymentId);
        }
      } catch (err) {
        setMessage({ type: 'error', text: 'Failed to confirm payment' });
        setIsProcessing(false);
      }
    } else {
      setMessage({ type: 'error', text: 'Payment failed. Please try again.' });
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="payment-form">
      <PaymentElement />

      <button
        disabled={isProcessing || !stripe || !elements}
        className="pay-button"
        type="submit"
      >
        {isProcessing ? (
          <>
            <span className="spinner"></span>
            Processing...
          </>
        ) : (
          '💳 Pay Now'
        )}
      </button>

      {message && (
        <div className={`message ${message.type}`}>
          {message.type === 'error' ? '❌' : '✅'} {message.text}
        </div>
      )}
    </form>
  );
};

export default CheckoutForm;
