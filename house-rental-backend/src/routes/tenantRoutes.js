// src/routes/tenantRoutes.js - Tenant Routes
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const tenantController = require('../controllers/tenantController');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { USER_ROLES } = require('../utils/constants');

// Validation rules
const createTenantValidation = [
  body('full_name').notEmpty().withMessage('Full name is required'),
  body('id_card').notEmpty().withMessage('ID card is required'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('email').optional().isEmail().withMessage('Invalid email format'),
];

// Routes
router.get('/', verifyToken, tenantController.getAllTenants);
router.get('/:id', verifyToken, tenantController.getTenantById);
router.post('/', verifyToken, requireRole(USER_ROLES.ADMIN), createTenantValidation, validate, tenantController.createTenant);
router.put('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), tenantController.updateTenant);
router.delete('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), tenantController.deleteTenant);

module.exports = router;