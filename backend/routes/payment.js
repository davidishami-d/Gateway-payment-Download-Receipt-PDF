const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const generateReceipt = require('../utils/generateReceipt');

// Get Stripe Publishable Key
router.get('/config', (req, res) => {
  res.json({
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
  });
});

// Create Payment Intent
router.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, email, description } = req.body;

    // Create PaymentIntent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      receipt_email: email,
      metadata: { description }
    });

    // Save payment record to MongoDB
    const payment = new Payment({
      stripePaymentIntentId: paymentIntent.id,
      amount: amount,
      customerEmail: email,
      description: description,
      status: 'pending'
    });
    await payment.save();

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      paymentId: payment._id
    });
  } catch (error) {
    console.error('Create Payment Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Confirm Payment Success
router.post('/confirm-payment', async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    const payment = await Payment.findOneAndUpdate(
      { stripePaymentIntentId: paymentIntentId },
      { status: 'succeeded' },
      { new: true }
    );

    res.json({
      message: 'Payment confirmed!',
      paymentId: payment._id,
      canDownload: true
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download Receipt PDF (Only for successful payments)
router.get('/download-receipt/:paymentId', async (req, res) => {
  try {
    const { paymentId } = req.params;
    const payment = await Payment.findById(paymentId);

    // Check if payment exists
    if (!payment) {
      return res.status(404).json({
        error: 'Payment not found',
        canDownload: false
      });
    }

    // ❌ BLOCK if payment not successful
    if (payment.status !== 'succeeded') {
      return res.status(403).json({
        error: 'Download not allowed. Payment not completed.',
        canDownload: false,
        status: payment.status
      });
    }

    // ✅ Generate PDF for successful payment
    const pdfBuffer = await generateReceipt(payment);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=receipt_${payment._id}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Download Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get All Payments (for admin/testing)
router.get('/payments', async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
