// src/routes/index.js - Main Router
const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./authRoutes');
const roomRoutes = require('./roomRoutes');
const tenantRoutes = require('./tenantRoutes');
const invoiceRoutes = require('./invoiceRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const contractRoutes = require('./contractRoutes');

// API Info
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'House Rental API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      rooms: '/api/rooms',
      tenants: '/api/tenants',
      invoices: '/api/invoices',
      dashboard: '/api/dashboard',
    },
  });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/rooms', roomRoutes);
router.use('/tenants', tenantRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/contracts', contractRoutes);

module.exports = router;