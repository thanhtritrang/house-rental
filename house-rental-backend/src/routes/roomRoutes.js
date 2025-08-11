// src/routes/roomRoutes.js - Room Routes
const express = require('express');
const router = express.Router();
const { body, query: queryValidator } = require('express-validator');
const roomController = require('../controllers/roomController');
const { verifyToken, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { USER_ROLES } = require('../utils/constants');

// Validation rules
const createRoomValidation = [
  body('room_number').notEmpty().withMessage('Room number is required'),
  body('floor').isInt({ min: 1 }).withMessage('Floor must be a positive integer'),
  body('area').isFloat({ min: 1 }).withMessage('Area must be a positive number'),
  body('room_type').isIn(['single', 'double', 'triple', 'studio']).withMessage('Invalid room type'),
  body('base_price').isFloat({ min: 0 }).withMessage('Base price must be a positive number'),
  body('max_occupants').isInt({ min: 1 }).withMessage('Max occupants must be at least 1'),
];

const updateRoomValidation = [
  body('room_number').optional().notEmpty().withMessage('Room number cannot be empty'),
  body('floor').optional().isInt({ min: 1 }).withMessage('Floor must be a positive integer'),
  body('area').optional().isFloat({ min: 1 }).withMessage('Area must be a positive number'),
  body('room_type').optional().isIn(['single', 'double', 'triple', 'studio']).withMessage('Invalid room type'),
  body('base_price').optional().isFloat({ min: 0 }).withMessage('Base price must be a positive number'),
  body('status').optional().isIn(['available', 'occupied', 'maintenance', 'reserved']).withMessage('Invalid status'),
];

// Routes
router.get('/', verifyToken, roomController.getAllRooms);
router.get('/available', roomController.getAvailableRooms);
router.get('/statistics', verifyToken, roomController.getRoomStatistics);
router.get('/:id', verifyToken, roomController.getRoomById);
router.post('/', verifyToken, requireRole(USER_ROLES.ADMIN), createRoomValidation, validate, roomController.createRoom);
router.put('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), updateRoomValidation, validate, roomController.updateRoom);
router.delete('/:id', verifyToken, requireRole(USER_ROLES.ADMIN), roomController.deleteRoom);
router.patch('/:id/status', verifyToken, requireRole(USER_ROLES.ADMIN), roomController.updateRoomStatus);

module.exports = router;