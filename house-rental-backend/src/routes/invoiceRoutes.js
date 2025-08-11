// // src/routes/invoiceRoutes.js - Invoice Routes
// const express = require('express');
// const router = express.Router();
// const { body } = require('express-validator');
// const invoiceController = require('../controllers/invoiceController');
// const { verifyToken, requireRole } = require('../middleware/auth');
// const { validate } = require('../middleware/validation');
// const { USER_ROLES } = require('../utils/constants');

// // Validation rules
// const createInvoiceValidation = [
//   body('contract_id').isInt().withMessage('Contract ID is required'),
//   body('month').isInt({ min: 1, max: 12 }).withMessage('Invalid month'),
//   body('year').isInt({ min: 2020 }).withMessage('Invalid year'),
// ];

// // Routes
// router.get('/', verifyToken, invoiceController.getAllInvoices);
// router.get('/:id', verifyToken, invoiceController.getInvoiceById);
// router.post('/generate-monthly', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.generateMonthlyInvoices);
// router.post('/', verifyToken, requireRole(USER_ROLES.ADMIN), createInvoiceValidation, validate, invoiceController.createInvoice);
// router.put('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.updateInvoice);
// router.patch('/:id/status', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.updateInvoiceStatus);

// module.exports = router;

// src/routes/invoiceRoutes.js - Invoice Routes (Updated)
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const invoiceController = require('../controllers/invoiceController');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { USER_ROLES } = require('../utils/constants');

// Validation rules
const createInvoiceValidation = [
  body('contract_id').isInt().withMessage('Contract ID is required'),
  body('month').isInt({ min: 1, max: 12 }).withMessage('Invalid month'),
  body('year').isInt({ min: 2020 }).withMessage('Invalid year'),
];

const addPaymentValidation = [
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be positive'),
  body('payment_method').optional().isIn(['cash', 'bank_transfer', 'credit_card', 'e_wallet']).withMessage('Invalid payment method'),
];

// Routes
router.get('/', verifyToken, invoiceController.getAllInvoices);
router.get('/:id', verifyToken, invoiceController.getInvoiceById);

// Invoice CRUD
router.post('/', verifyToken, requireRole(USER_ROLES.ADMIN), createInvoiceValidation, validate, invoiceController.createInvoice);
router.put('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.updateInvoice);
router.patch('/:id/status', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.updateInvoiceStatus);
router.delete('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.deleteInvoice);

// Payment operations
router.post('/:id/payments', verifyToken, requireRole(USER_ROLES.ADMIN), addPaymentValidation, validate, invoiceController.addPayment);
router.get('/:id/payments', verifyToken, invoiceController.getInvoicePayments);
router.delete('/:id/payments/:paymentId', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.deletePayment);

// Bulk operations
router.post('/generate-monthly', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.generateMonthlyInvoices);

// Export operations
router.get('/:id/export-pdf', verifyToken, invoiceController.exportInvoicePDF);
router.post('/:id/send-email', verifyToken, requireRole(USER_ROLES.ADMIN), invoiceController.sendInvoiceEmail);

module.exports = router;