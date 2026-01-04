import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements } from '@stripe/react-stripe-js';
import CheckoutForm from './components/CheckoutForm';
import PaymentSuccess from './components/PaymentSuccess';
import './App.css';

function App() {
  const [stripePromise, setStripePromise] = useState(null);
  const [clientSecret, setClientSecret] = useState('');
  const [paymentIntentId, setPaymentIntentId] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [currentStep, setCurrentStep] = useState('form');
  const [formData, setFormData] = useState({
    email: '',
    amount: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);

  // Load Stripe publishable key on mount
  useEffect(() => {
    fetch('http://localhost:5000/api/config')
      .then((res) => res.json())
      .then((data) => {
        setStripePromise(loadStripe(data.publishableKey));
      })
      .catch((err) => console.error('Failed to load Stripe config:', err));
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const createPaymentIntent = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: parseFloat(formData.amount),
          email: formData.email,
          description: formData.description
        })
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setClientSecret(data.clientSecret);
      setPaymentIntentId(data.paymentIntentId);
      setPaymentId(data.paymentId);
      setCurrentStep('payment');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to create payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    setCurrentStep('success');
  };

  // Step Indicator
  const StepIndicator = () => (
    <div className="step-indicator">
      <div className={`step ${currentStep === 'form' ? 'active' : 'completed'}`}>
        <span className="step-number">1</span>
        <span className="step-label">Details</span>
      </div>
      <div className="step-line"></div>
      <div className={`step ${currentStep === 'payment' ? 'active' : currentStep === 'success' ? 'completed' : ''}`}>
        <span className="step-number">2</span>
        <span className="step-label">Payment</span>
      </div>
      <div className="step-line"></div>
      <div className={`step ${currentStep === 'success' ? 'active' : ''}`}>
        <span className="step-number">3</span>
        <span className="step-label">Receipt</span>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <h1>Payment System</h1>

      <StepIndicator />

      {/* STEP 1: Order Form */}
      {currentStep === 'form' && (
        <form onSubmit={createPaymentIntent} className="order-form">
          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              placeholder="your@email.com"
            />
          </div>

          <div className="form-group">
            <label>Amount (USD) *</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              required
              min="1"
              step="0.01"
              placeholder="10.00"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Product or service"
            />
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Processing...' : 'Proceed to Payment →'}
          </button>
        </form>
      )}

      {/* STEP 2: Stripe Payment */}
      {currentStep === 'payment' && stripePromise && clientSecret && (
        <div className="payment-step">
          <div className="payment-summary-header">
            <h3>Amount to Pay</h3>
            <span className="amount-display">
              ${parseFloat(formData.amount).toFixed(2)}
            </span>
          </div>

          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm
              paymentIntentId={paymentIntentId}
              paymentId={paymentId}
              onSuccess={handlePaymentSuccess}
            />
          </Elements>

          <button
            onClick={() => setCurrentStep('form')}
            className="back-button"
          >
            ← Back
          </button>
        </div>
      )}

      {/* STEP 3: Success & Download */}
      {currentStep === 'success' && (
        <PaymentSuccess
          paymentId={paymentId}
          paymentDetails={{
            amount: parseFloat(formData.amount),
            email: formData.email,
            description: formData.description
          }}
        />
      )}
    </div>
  );
}

export default App;
