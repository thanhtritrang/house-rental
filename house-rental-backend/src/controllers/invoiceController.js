// src/controllers/invoiceController.js - Invoice Controller
const { query, transaction } = require('../config/database');
const { HTTP_STATUS, INVOICE_STATUS } = require('../utils/constants');
const { asyncHandler, generateInvoiceNumber } = require('../utils/helpers');
const dayjs = require('dayjs');

// Get all invoices
const getAllInvoices = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    status, 
    month, 
    year,
    room_id,
    tenant_id 
  } = req.query;

  // Build WHERE clause
  let whereConditions = [];
  let queryParams = [];

  if (status) {
    whereConditions.push('i.status = ?');
    queryParams.push(status);
  }

  if (month) {
    whereConditions.push('i.month = ?');
    queryParams.push(month);
  }

  if (year) {
    whereConditions.push('i.year = ?');
    queryParams.push(year);
  }

  if (room_id) {
    whereConditions.push('i.room_id = ?');
    queryParams.push(room_id);
  }

  if (tenant_id) {
    whereConditions.push('i.tenant_id = ?');
    queryParams.push(tenant_id);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Get invoices
  const invoices = await query(
    `SELECT 
      i.*,
      r.room_number,
      t.full_name as tenant_name,
      t.phone as tenant_phone
    FROM invoices i
    JOIN rooms r ON i.room_id = r.id
    JOIN tenants t ON i.tenant_id = t.id
    ${whereClause}
    ORDER BY i.created_at DESC
    LIMIT ? OFFSET ?`,
    [...queryParams, parseInt(limit), (page - 1) * limit]
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: invoices,
  });
});

// Get invoice by ID
const getInvoiceById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const invoices = await query(
    `SELECT 
      i.*,
      r.room_number,
      r.area,
      t.full_name as tenant_name,
      t.phone as tenant_phone,
      t.email as tenant_email,
      rc.monthly_rent as contract_rent
    FROM invoices i
    JOIN rooms r ON i.room_id = r.id
    JOIN tenants t ON i.tenant_id = t.id
    JOIN rental_contracts rc ON i.contract_id = rc.id
    WHERE i.id = ?`,
    [id]
  );

  if (invoices.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  const invoice = invoices[0];

  // Get payment history
  const payments = await query(
    `SELECT * FROM payments WHERE invoice_id = ? ORDER BY payment_date DESC`,
    [id]
  );

  invoice.payments = payments;

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: invoice,
  });
});

// Create invoice
const createInvoice = asyncHandler(async (req, res) => {
  const {
    contract_id,
    month,
    year,
    electricity_reading,
    water_reading,
    other_charges = 0,
    other_charges_description,
    discount = 0,
    notes,
  } = req.body;

  // Get contract details
  const contracts = await query(
    `SELECT 
      rc.*,
      r.base_price,
      t.full_name
    FROM rental_contracts rc
    JOIN rooms r ON rc.room_id = r.id
    JOIN tenants t ON rc.tenant_id = t.id
    WHERE rc.id = ? AND rc.status = 'active'`,
    [contract_id]
  );

  if (contracts.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Active contract not found',
    });
  }

  const contract = contracts[0];

  // Check if invoice already exists
  const existing = await query(
    'SELECT id FROM invoices WHERE contract_id = ? AND month = ? AND year = ?',
    [contract_id, month, year]
  );

  if (existing.length > 0) {
    return res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      message: 'Invoice already exists for this month',
    });
  }

  // Calculate charges
  // TODO: Get utility rates and calculate based on readings
  const electricity_charge = electricity_reading ? electricity_reading * 3500 : 0;
  const water_charge = water_reading ? water_reading * 15000 : 0;
  const room_charge = contract.monthly_rent;

  // Create invoice
  const invoice_number = generateInvoiceNumber();
  const invoice_date = dayjs().format('YYYY-MM-DD');
  const due_date = dayjs().add(7, 'day').format('YYYY-MM-DD');

  const result = await query(
    `INSERT INTO invoices 
    (invoice_number, contract_id, room_id, tenant_id, invoice_date, due_date, 
     month, year, room_charge, electricity_charge, water_charge, 
     other_charges, other_charges_description, discount, status, notes, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      invoice_number,
      contract_id,
      contract.room_id,
      contract.tenant_id,
      invoice_date,
      due_date,
      month,
      year,
      room_charge,
      electricity_charge,
      water_charge,
      other_charges,
      other_charges_description,
      discount,
      INVOICE_STATUS.PENDING,
      notes,
      req.user.id,
    ]
  );

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Invoice created successfully',
    data: {
      id: result.insertId,
      invoice_number,
    },
  });
});

// Generate monthly invoices for all active contracts
const generateMonthlyInvoices = asyncHandler(async (req, res) => {
  const { month, year } = req.body;

  if (!month || !year) {
    const current = dayjs();
    month = month || current.month() + 1;
    year = year || current.year();
  }

  // Get all active contracts
  const contracts = await query(
    `SELECT 
      rc.id as contract_id,
      rc.room_id,
      rc.tenant_id,
      rc.monthly_rent,
      r.room_number,
      t.full_name
    FROM rental_contracts rc
    JOIN rooms r ON rc.room_id = r.id
    JOIN tenants t ON rc.tenant_id = t.id
    WHERE rc.status = 'active'`
  );

  let created = 0;
  let skipped = 0;

  for (const contract of contracts) {
    // Check if invoice already exists
    const existing = await query(
      'SELECT id FROM invoices WHERE contract_id = ? AND month = ? AND year = ?',
      [contract.contract_id, month, year]
    );

    if (existing.length > 0) {
      skipped++;
      continue;
    }

    // Create invoice
    const invoice_number = generateInvoiceNumber();
    const invoice_date = dayjs().format('YYYY-MM-DD');
    const due_date = dayjs().date(5).format('YYYY-MM-DD'); // Due on 5th of month

    await query(
      `INSERT INTO invoices 
      (invoice_number, contract_id, room_id, tenant_id, invoice_date, due_date, 
       month, year, room_charge, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoice_number,
        contract.contract_id,
        contract.room_id,
        contract.tenant_id,
        invoice_date,
        due_date,
        month,
        year,
        contract.monthly_rent,
        INVOICE_STATUS.PENDING,
        req.user.id,
      ]
    );

    created++;
  }

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: `Monthly invoices generated: ${created} created, ${skipped} skipped`,
    data: {
      created,
      skipped,
      total: contracts.length,
    },
  });
});

// Update invoice
const updateInvoice = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  // Check if invoice exists
  const invoices = await query('SELECT id FROM invoices WHERE id = ?', [id]);
  
  if (invoices.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  // Build update query
  const updateFields = [];
  const updateValues = [];

  Object.keys(updates).forEach(key => {
    if (updates[key] !== undefined && key !== 'id' && key !== 'invoice_number') {
      updateFields.push(`${key} = ?`);
      updateValues.push(updates[key]);
    }
  });

  if (updateFields.length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'No fields to update',
    });
  }

  updateValues.push(id);

  await query(
    `UPDATE invoices SET ${updateFields.join(', ')} WHERE id = ?`,
    updateValues
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Invoice updated successfully',
  });
});

// Update invoice status
const updateInvoiceStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!Object.values(INVOICE_STATUS).includes(status)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Invalid invoice status',
    });
  }

  const result = await query(
    'UPDATE invoices SET status = ? WHERE id = ?',
    [status, id]
  );

  if (result.affectedRows === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Invoice status updated successfully',
  });
});

// module.exports = {
//   getAllInvoices,
//   getInvoiceById,
//   createInvoice,
//   generateMonthlyInvoices,
//   updateInvoice,
//   updateInvoiceStatus,
// };

// src/controllers/invoiceController.js - Thêm vào cuối file

// Add payment to invoice
const addPayment = asyncHandler(async (req, res) => {
  const { id } = req.params; // invoice_id
  const {
    amount,
    payment_date,
    payment_method = 'cash',
    transaction_id,
    receipt_number,
    notes
  } = req.body;

  // Check if invoice exists
  const invoices = await query(
    'SELECT id, total_amount, status FROM invoices WHERE id = ?',
    [id]
  );

  if (invoices.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  const invoice = invoices[0];

  // Create payment record
  const result = await query(
    `INSERT INTO payments 
    (invoice_id, payment_date, amount, payment_method, transaction_id, receipt_number, notes, recorded_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      payment_date || dayjs().format('YYYY-MM-DD HH:mm:ss'),
      amount,
      payment_method,
      transaction_id || null,
      receipt_number || null,
      notes || null,
      req.user ? req.user.id : 1
    ]
  );

  // Get total paid amount for this invoice
  const totalPaidResult = await query(
    'SELECT COALESCE(SUM(amount), 0) as total_paid FROM payments WHERE invoice_id = ?',
    [id]
  );
  const totalPaid = totalPaidResult[0].total_paid;

  // Update invoice status based on payment
  let newStatus = invoice.status;
  if (totalPaid >= invoice.total_amount) {
    newStatus = 'paid';
  } else if (totalPaid > 0) {
    newStatus = 'partial';
  }

  if (newStatus !== invoice.status) {
    await query(
      'UPDATE invoices SET status = ? WHERE id = ?',
      [newStatus, id]
    );
  }

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Payment added successfully',
    data: {
      id: result.insertId,
      invoice_id: id,
      amount,
      total_paid: totalPaid,
      invoice_status: newStatus
    }
  });
});

// Get payments for invoice
const getInvoicePayments = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if invoice exists
  const invoices = await query(
    'SELECT id FROM invoices WHERE id = ?',
    [id]
  );

  if (invoices.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  // Get payments
  const payments = await query(
    `SELECT 
      p.*,
      u.full_name as recorded_by_name
    FROM payments p
    LEFT JOIN users u ON p.recorded_by = u.id
    WHERE p.invoice_id = ?
    ORDER BY p.payment_date DESC`,
    [id]
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: payments
  });
});

// Delete payment
const deletePayment = asyncHandler(async (req, res) => {
  const { id, paymentId } = req.params;

  // Check if payment exists
  const payments = await query(
    'SELECT id, amount FROM payments WHERE id = ? AND invoice_id = ?',
    [paymentId, id]
  );

  if (payments.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Payment not found',
    });
  }

  // Delete payment
  await query('DELETE FROM payments WHERE id = ?', [paymentId]);

  // Recalculate invoice status
  const totalPaidResult = await query(
    'SELECT COALESCE(SUM(amount), 0) as total_paid FROM payments WHERE invoice_id = ?',
    [id]
  );
  const totalPaid = totalPaidResult[0].total_paid;

  const invoices = await query(
    'SELECT total_amount FROM invoices WHERE id = ?',
    [id]
  );
  const invoice = invoices[0];

  // Update invoice status
  let newStatus = 'pending';
  if (totalPaid >= invoice.total_amount) {
    newStatus = 'paid';
  } else if (totalPaid > 0) {
    newStatus = 'partial';
  }

  await query(
    'UPDATE invoices SET status = ? WHERE id = ?',
    [newStatus, id]
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Payment deleted successfully'
  });
});

// Delete invoice
const deleteInvoice = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if invoice has payments
  const payments = await query(
    'SELECT COUNT(*) as count FROM payments WHERE invoice_id = ?',
    [id]
  );

  if (payments[0].count > 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Cannot delete invoice with payments. Delete payments first.',
    });
  }

  // Delete invoice
  const result = await query('DELETE FROM invoices WHERE id = ?', [id]);

  if (result.affectedRows === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Invoice deleted successfully'
  });
});

// Export to PDF (placeholder)
const exportInvoicePDF = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Get invoice details
  const invoices = await query(
    `SELECT 
      i.*,
      r.room_number,
      r.area,
      t.full_name as tenant_name,
      t.phone as tenant_phone,
      t.email as tenant_email,
      t.permanent_address as tenant_address
    FROM invoices i
    JOIN rooms r ON i.room_id = r.id
    JOIN tenants t ON i.tenant_id = t.id
    WHERE i.id = ?`,
    [id]
  );

  if (invoices.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  // TODO: Implement PDF generation
  // For now, return invoice data
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'PDF export not yet implemented',
    data: invoices[0]
  });
});

// Send invoice email (placeholder)
const sendInvoiceEmail = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Get invoice with tenant email
  const invoices = await query(
    `SELECT 
      i.invoice_number,
      t.email,
      t.full_name
    FROM invoices i
    JOIN tenants t ON i.tenant_id = t.id
    WHERE i.id = ?`,
    [id]
  );

  if (invoices.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Invoice not found',
    });
  }

  const invoice = invoices[0];

  if (!invoice.email) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Tenant does not have an email address',
    });
  }

  // TODO: Implement email sending
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: `Email would be sent to ${invoice.email}`,
    data: {
      to: invoice.email,
      invoice_number: invoice.invoice_number
    }
  });
});

// Update exports
module.exports = {
  getAllInvoices,
  getInvoiceById,
  createInvoice,
  generateMonthlyInvoices,
  updateInvoice,
  updateInvoiceStatus,
  addPayment,
  getInvoicePayments,
  deletePayment,
  deleteInvoice,
  exportInvoicePDF,
  sendInvoiceEmail,
};