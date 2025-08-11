// src/middleware/errorHandler.js - Global Error Handler
const { HTTP_STATUS, ERROR_MESSAGES } = require('../utils/constants');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
  });

  // MySQL duplicate key error
  if (err.code === 'ER_DUP_ENTRY') {
    const field = err.message.match(/key '(.+?)'/)?.[1] || 'field';
    error.message = `Duplicate value for ${field}`;
    error.statusCode = HTTP_STATUS.CONFLICT;
  }

  // MySQL foreign key constraint error
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    error.message = 'Referenced resource does not exist';
    error.statusCode = HTTP_STATUS.BAD_REQUEST;
  }

  // Validation error
  if (err.name === 'ValidationError') {
    error.message = ERROR_MESSAGES.VALIDATION_ERROR;
    error.statusCode = HTTP_STATUS.UNPROCESSABLE_ENTITY;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error.message = ERROR_MESSAGES.TOKEN_INVALID;
    error.statusCode = HTTP_STATUS.UNAUTHORIZED;
  }

  if (err.name === 'TokenExpiredError') {
    error.message = ERROR_MESSAGES.TOKEN_EXPIRED;
    error.statusCode = HTTP_STATUS.UNAUTHORIZED;
  }

  res.status(error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: error.message || ERROR_MESSAGES.SERVER_ERROR,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;