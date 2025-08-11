// src/routes/contractRoutes.js - Contract Routes
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const contractController = require('../controllers/contractController');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { USER_ROLES } = require('../utils/constants');

// Validation rules
const createContractValidation = [
  body('room_id').isInt().withMessage('Room ID is required'),
  body('tenant_id').isInt().withMessage('Tenant ID is required'),
  body('start_date').isISO8601().withMessage('Valid start date is required'),
  body('monthly_rent').isFloat({ min: 0 }).withMessage('Monthly rent must be positive'),
  body('deposit_amount').isFloat({ min: 0 }).withMessage('Deposit amount must be positive'),
  body('payment_day').optional().isInt({ min: 1, max: 31 }).withMessage('Payment day must be between 1-31'),
];

const updateContractValidation = [
  body('monthly_rent').optional().isFloat({ min: 0 }).withMessage('Monthly rent must be positive'),
  body('deposit_amount').optional().isFloat({ min: 0 }).withMessage('Deposit amount must be positive'),
  body('payment_day').optional().isInt({ min: 1, max: 31 }).withMessage('Payment day must be between 1-31'),
  body('end_date').optional().isISO8601().withMessage('Valid end date is required'),
];

// Routes
router.get('/', verifyToken, contractController.getAllContracts);
router.get('/:id', verifyToken, contractController.getContractById);
router.post('/', verifyToken, requireRole(USER_ROLES.ADMIN), createContractValidation, validate, contractController.createContract);
router.put('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), updateContractValidation, validate, contractController.updateContract);
router.patch('/:id/status', verifyToken, requireRole(USER_ROLES.ADMIN), contractController.updateContractStatus);
router.post('/:id/renew', verifyToken, requireRole(USER_ROLES.ADMIN), contractController.renewContract);
router.post('/:id/terminate', verifyToken, requireRole(USER_ROLES.ADMIN), contractController.terminateContract);
router.delete('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), contractController.deleteContract);

module.exports = router;