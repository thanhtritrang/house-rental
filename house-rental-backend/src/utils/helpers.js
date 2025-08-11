// src/utils/helpers.js - FIXED VERSION
const crypto = require('crypto');
const dayjs = require('dayjs');

// Generate random string
const generateRandomString = (length = 10) => {
  return crypto.randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length)
    .toUpperCase();
};

// Generate invoice number
// const generateInvoiceNumber = () => {
//   const date = dayjs().format('YYYYMM');
//   const random = generateRandomString(4);
//   return `INV-${date}-${random}`;
// };

const generateInvoiceNumber = () => {
  const year = dayjs().year();
  const month = String(dayjs().month() + 1).padStart(2, '0');
  const day = String(dayjs().date()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `INV-${year}${month}${day}-${random}`;
};

// Generate contract number
const generateContractNumber = () => {
  const date = dayjs().format('YYYYMM');
  const random = generateRandomString(4);
  return `CTR-${date}-${random}`;
};

// Calculate date difference
const calculateDateDiff = (startDate, endDate, unit = 'day') => {
  return dayjs(endDate).diff(dayjs(startDate), unit);
};

// Format currency
const formatCurrency = (amount, locale = 'vi-VN', currency = 'VND') => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

// Paginate results - FIXED to ensure integers
const paginate = (page = 1, limit = 10) => {
  // Convert to integers and validate
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 10;
  
  // Ensure positive values
  const safePage = Math.max(1, pageNum);
  const safeLimit = Math.max(1, Math.min(100, limitNum)); // Max 100 items per page
  
  const offset = (safePage - 1) * safeLimit;
  
  return { 
    offset: offset, 
    limit: safeLimit 
  };
};

// Build pagination response
const buildPaginationResponse = (data, total, page, limit) => {
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 10;
  const totalNum = parseInt(total) || 0;
  
  return {
    data,
    pagination: {
      total: totalNum,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(totalNum / limitNum),
      hasNext: pageNum * limitNum < totalNum,
      hasPrev: pageNum > 1,
    },
  };
};

// Async error handler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};


module.exports = {
  generateRandomString,
  generateInvoiceNumber,
  generateContractNumber,
  calculateDateDiff,
  formatCurrency,
  paginate,
  buildPaginationResponse,
  asyncHandler,
};
