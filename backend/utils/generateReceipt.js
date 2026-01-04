const PDFDocument = require('pdfkit');

const generateReceipt = (payment) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50
      });

      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // ===== HEADER =====
      doc
        .fillColor('#667eea')
        .fontSize(28)
        .font('Helvetica-Bold')
        .text('PAYMENT RECEIPT', { align: 'center' });

      doc.moveDown(0.5);

      doc
        .fillColor('#28a745')
        .fontSize(12)
        .text('✓ PAYMENT SUCCESSFUL', { align: 'center' });

      doc.moveDown(1.5);

      // Divider
      doc
        .strokeColor('#e0e0e0')
        .lineWidth(1)
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .stroke();

      doc.moveDown(1);

      // ===== RECEIPT DETAILS =====
      doc
        .fillColor('#333')
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('Receipt Details', { underline: true });

      doc.moveDown(0.5);
      doc.font('Helvetica').fontSize(11);

      const details = [
        { label: 'Receipt ID:', value: payment._id.toString() },
        { label: 'Transaction ID:', value: payment.stripePaymentIntentId },
        { label: 'Date:', value: new Date(payment.createdAt).toLocaleString() },
        { label: 'Status:', value: payment.status.toUpperCase() },
      ];

      details.forEach(({ label, value }) => {
        doc
          .fillColor('#666')
          .text(label, 50, doc.y, { continued: true, width: 150 })
          .fillColor('#333')
          .text(value);
        doc.moveDown(0.3);
      });

      doc.moveDown(1);

      // Divider
      doc.strokeColor('#e0e0e0').moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(1);

      // ===== CUSTOMER DETAILS =====
      doc
        .fillColor('#333')
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('Customer Details', { underline: true });

      doc.moveDown(0.5);
      doc.font('Helvetica').fontSize(11);
      doc
        .fillColor('#666')
        .text('Email:', { continued: true, width: 150 })
        .fillColor('#333')
        .text(payment.customerEmail);

      doc.moveDown(1.5);

      // Divider
      doc.strokeColor('#e0e0e0').moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(1);

      // ===== PAYMENT SUMMARY =====
      doc
        .fillColor('#333')
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('Payment Summary', { underline: true });

      doc.moveDown(0.5);
      doc.font('Helvetica').fontSize(11);

      if (payment.description) {
        doc
          .fillColor('#666')
          .text('Description:', { continued: true, width: 150 })
          .fillColor('#333')
          .text(payment.description);
        doc.moveDown(0.3);
      }

      doc
        .fillColor('#666')
        .text('Currency:', { continued: true, width: 150 })
        .fillColor('#333')
        .text(payment.currency.toUpperCase());

      doc.moveDown(1);

      // Amount Box
      const boxY = doc.y;
      doc.fillColor('#f8f9fa').rect(50, boxY, 495, 60).fill();

      doc
        .fillColor('#333')
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('Total Amount Paid', 70, boxY + 20);

      doc
        .fillColor('#667eea')
        .fontSize(24)
        .text(`$${payment.amount.toFixed(2)} USD`, 350, boxY + 15);

      doc.y = boxY + 80;

      // ===== FOOTER =====
      doc
        .strokeColor('#667eea')
        .lineWidth(2)
        .moveTo(50, doc.y)
        .lineTo(545, doc.y)
        .stroke();

      doc.moveDown(1);

      doc
        .fillColor('#999')
        .fontSize(9)
        .font('Helvetica')
        .text('This is a computer-generated receipt.', { align: 'center' });

      doc.moveDown(0.5);

      doc
        .fillColor('#667eea')
        .fontSize(10)
        .text('Thank you for your payment!', { align: 'center' });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = generateReceipt;
