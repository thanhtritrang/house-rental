// src/utils/constants.js - Application constants
module.exports = {
  USER_ROLES: {
    ADMIN: 'admin',
    USER: 'user',
    TENANT: 'tenant',
  },
  
  ROOM_STATUS: {
    AVAILABLE: 'available',
    OCCUPIED: 'occupied',
    MAINTENANCE: 'maintenance',
    RESERVED: 'reserved',
  },
  
  CONTRACT_STATUS : {
    PENDING: 'pending',
    ACTIVE: 'active', 
    EXPIRED: 'expired',
    TERMINATED: 'terminated'
  },

  ROOM_TYPES: {
    SINGLE: 'single',
    DOUBLE: 'double',
    TRIPLE: 'triple',
    STUDIO: 'studio',
  },
  
  CONTRACT_STATUS: {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    TERMINATED: 'terminated',
    PENDING: 'pending',
  },
  
  INVOICE_STATUS: {
    PENDING: 'pending',
    PAID: 'paid',
    PARTIAL: 'partial',
    OVERDUE: 'overdue',
    CANCELLED: 'cancelled',
  },
  
  PAYMENT_METHODS: {
    CASH: 'cash',
    BANK_TRANSFER: 'bank_transfer',
    CREDIT_CARD: 'credit_card',
    E_WALLET: 'e_wallet',
  },
  
  UTILITY_TYPES: {
    ELECTRICITY: 'electricity',
    WATER: 'water',
    INTERNET: 'internet',
    PARKING: 'parking',
    CLEANING: 'cleaning',
    OTHER: 'other',
  },
  
  MAINTENANCE_PRIORITY: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    URGENT: 'urgent',
  },
  
  MAINTENANCE_STATUS: {
    PENDING: 'pending',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
  },
  
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
  },
  
  ERROR_MESSAGES: {
    UNAUTHORIZED: 'Unauthorized access',
    FORBIDDEN: 'You do not have permission to perform this action',
    NOT_FOUND: 'Resource not found',
    INVALID_CREDENTIALS: 'Invalid email or password',
    TOKEN_EXPIRED: 'Token has expired',
    TOKEN_INVALID: 'Invalid token',
    VALIDATION_ERROR: 'Validation failed',
    SERVER_ERROR: 'Internal server error',
    DUPLICATE_ENTRY: 'Duplicate entry found',
  },
  
  SUCCESS_MESSAGES: {
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logout successful',
    CREATED: 'Resource created successfully',
    UPDATED: 'Resource updated successfully',
    DELETED: 'Resource deleted successfully',
    PASSWORD_RESET: 'Password reset successful',
    EMAIL_SENT: 'Email sent successfully',
  },
};