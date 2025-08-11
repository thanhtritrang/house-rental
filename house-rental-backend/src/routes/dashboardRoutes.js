// src/routes/dashboardRoutes.js - Updated with new endpoints
const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken } = require('../middleware/auth');

// All dashboard routes require authentication
router.use(verifyToken);

router.get('/statistics', dashboardController.getStatistics);
router.get('/revenue', dashboardController.getRevenueData);
router.get('/recent-activities', dashboardController.getRecentActivities);
router.get('/occupancy', dashboardController.getOccupancyStats);
router.get('/financial-summary', dashboardController.getFinancialSummary);

module.exports = router;