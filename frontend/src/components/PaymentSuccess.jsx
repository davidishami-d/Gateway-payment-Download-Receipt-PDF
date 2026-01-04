import React, { useState } from 'react';

const PaymentSuccess = ({ paymentId, paymentDetails }) => {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);

  const downloadReceipt = async () => {
    setDownloading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/download-receipt/${paymentId}`
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Download failed');
      }

      // Get PDF blob
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `receipt_${paymentId}.pdf`;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="success-container">
      <div className="success-icon">✓</div>
      <h2>Payment Successful!</h2>
      <p className="success-message">
        Thank you! Your transaction has been completed.
      </p>

      <div className="payment-summary">
        <h3>Payment Summary</h3>
        <div className="summary-row">
          <span>Amount Paid:</span>
          <strong>${paymentDetails?.amount?.toFixed(2)} USD</strong>
        </div>
        <div className="summary-row">
          <span>Email:</span>
          <span>{paymentDetails?.email}</span>
        </div>
        <div className="summary-row">
          <span>Transaction ID:</span>
          <span className="transaction-id">{paymentId}</span>
        </div>
      </div>

      <button
        onClick={downloadReceipt}
        disabled={downloading}
        className="download-button"
      >
        {downloading ? (
          <>
            <span className="spinner"></span>
            Generating PDF...
          </>
        ) : (
          '📄 Download Receipt (PDF)'
        )}
      </button>

      {error && <div className="error-message">❌ {error}</div>}

      <button
        onClick={() => window.location.reload()}
        className="new-payment-button"
      >
        Make Another Payment
      </button>
    </div>
  );
};

export default PaymentSuccess;
