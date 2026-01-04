const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db.js');
const paymentRoutes = require('./routes/payment.js');

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', paymentRoutes);

// Health Check Route
app.get('/', (req, res) => {
  res.json({ 
    message: '🚀 Stripe Payment API is running!',
    endpoints: {
      config: 'GET /api/config',
      createPayment: 'POST /api/create-payment-intent',
      confirmPayment: 'POST /api/confirm-payment',
      downloadReceipt: 'GET /api/download-receipt/:paymentId',
      allPayments: 'GET /api/payments'
    }
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🔥 Server running on http://localhost:${PORT}`);
});
