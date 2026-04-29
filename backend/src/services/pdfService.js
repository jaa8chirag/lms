const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { uploadToS3 } = require('./storageService');

/**
 * Generates a PDF certificate for course completion.
 * Uploads it to S3 and returns the URL.
 *
 * @param {Object} options
 * @param {Object} options.student - User model instance
 * @param {Object} options.course - Course model instance
 * @param {Object} options.enrollment - Enrollment model instance
 * @returns {Promise<string>} - Certificate URL
 */
const generateCertificate = async ({ student, course, enrollment }) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0 });
    const chunks = [];

    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', async () => {
      try {
        const buffer = Buffer.concat(chunks);
        const url = await uploadToS3(
          { buffer, originalname: 'certificate.pdf', mimetype: 'application/pdf' },
          `tenants/${course.tenant_id}/certificates`
        );
        resolve(url);
      } catch (error) {
        reject(error);
      }
    });
    doc.on('error', reject);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    // ---- Background ----
    doc.rect(0, 0, pageWidth, pageHeight).fill('#0f0e17');

    // ---- Decorative Border ----
    doc.rect(20, 20, pageWidth - 40, pageHeight - 40)
      .lineWidth(3)
      .strokeColor('#6366f1')
      .stroke();

    // ---- Header ----
    doc.fontSize(14).fillColor('#a5b4fc').font('Helvetica')
      .text('THIS IS TO CERTIFY THAT', 0, 70, { align: 'center', width: pageWidth });

    // ---- Student Name ----
    doc.fontSize(48).fillColor('#ffffff').font('Helvetica-Bold')
      .text(student.name, 0, 100, { align: 'center', width: pageWidth });

    // ---- Divider ----
    doc.moveTo(pageWidth * 0.2, 165).lineTo(pageWidth * 0.8, 165)
      .lineWidth(1).strokeColor('#6366f1').stroke();

    // ---- Body Text ----
    doc.fontSize(16).fillColor('#e2e8f0').font('Helvetica')
      .text('has successfully completed the course', 0, 180, { align: 'center', width: pageWidth });

    // ---- Course Name ----
    doc.fontSize(28).fillColor('#a5b4fc').font('Helvetica-Bold')
      .text(course.title, 0, 210, { align: 'center', width: pageWidth });

    // ---- Completion Date ----
    const completionDate = new Date(enrollment.completed_at || Date.now()).toLocaleDateString('en-IN', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
    doc.fontSize(13).fillColor('#94a3b8').font('Helvetica')
      .text(`Completed on ${completionDate}`, 0, 255, { align: 'center', width: pageWidth });

    // ---- Certificate ID ----
    doc.fontSize(10).fillColor('#475569')
      .text(`Certificate ID: ${enrollment.id}`, 0, pageHeight - 60, { align: 'center', width: pageWidth });

    doc.end();
  });
};

/**
 * Generates a PDF invoice for a course payment.
 *
 * @param {Object} options
 * @returns {Promise<string>} - Invoice URL
 */
const generateInvoice = async ({ payment, student, course, tenant }) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];

    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', async () => {
      try {
        const buffer = Buffer.concat(chunks);
        const url = await uploadToS3(
          { buffer, originalname: 'invoice.pdf', mimetype: 'application/pdf' },
          `tenants/${tenant.id}/invoices`
        );
        resolve(url);
      } catch (error) {
        reject(error);
      }
    });
    doc.on('error', reject);

    // Header
    doc.fontSize(24).fillColor('#1e293b').font('Helvetica-Bold').text('INVOICE', 50, 50);
    doc.fontSize(10).fillColor('#64748b').font('Helvetica').text(`Invoice #${payment.id.slice(0, 8).toUpperCase()}`, 50, 80);
    doc.text(`Date: ${new Date(payment.created_at).toLocaleDateString()}`, 50, 95);

    // From / To
    doc.fontSize(12).fillColor('#1e293b').font('Helvetica-Bold').text('From:', 50, 140);
    doc.fontSize(11).font('Helvetica').fillColor('#374151').text(tenant.name, 50, 158);

    doc.fontSize(12).fillColor('#1e293b').font('Helvetica-Bold').text('Bill To:', 300, 140);
    doc.fontSize(11).font('Helvetica').fillColor('#374151')
      .text(student.name, 300, 158)
      .text(student.email, 300, 173);

    // Items Table Header
    doc.moveTo(50, 220).lineTo(550, 220).strokeColor('#e5e7eb').stroke();
    doc.fontSize(11).fillColor('#6b7280').font('Helvetica-Bold')
      .text('Item', 50, 230).text('Amount', 450, 230);
    doc.moveTo(50, 250).lineTo(550, 250).strokeColor('#e5e7eb').stroke();

    // Line Item
    doc.fontSize(11).fillColor('#1e293b').font('Helvetica')
      .text(course.title, 50, 265).text(`₹${payment.amount}`, 450, 265);

    if (payment.discount_amount > 0) {
      doc.fillColor('#10b981').text(`Discount`, 50, 285).text(`-₹${payment.discount_amount}`, 450, 285);
    }

    // Total
    doc.moveTo(50, 310).lineTo(550, 310).strokeColor('#e5e7eb').stroke();
    doc.fontSize(13).fillColor('#1e293b').font('Helvetica-Bold')
      .text('Total Paid', 50, 320).text(`₹${payment.amount}`, 450, 320);

    doc.end();
  });
};

module.exports = { generateCertificate, generateInvoice };
