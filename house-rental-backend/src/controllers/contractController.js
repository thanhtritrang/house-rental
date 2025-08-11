// src/controllers/contractController.js - Contract Controller (FIXED)
const { query, transaction } = require('../config/database');
const { HTTP_STATUS } = require('../utils/constants');
const { asyncHandler } = require('../utils/helpers');
const dayjs = require('dayjs');

// Get all contracts
const getAllContracts = asyncHandler(async (req, res) => {
  const { 
    page = 1, 
    limit = 10, 
    status,
    room_id,
    tenant_id,
    start_date,
    end_date
  } = req.query;

  // Build WHERE clause
  let whereConditions = [];
  let queryParams = [];

  if (status) {
    whereConditions.push('rc.status = ?');
    queryParams.push(status);
  }

  if (room_id) {
    whereConditions.push('rc.room_id = ?');
    queryParams.push(room_id);
  }

  if (tenant_id) {
    whereConditions.push('rc.tenant_id = ?');
    queryParams.push(tenant_id);
  }

  if (start_date) {
    whereConditions.push('rc.start_date >= ?');
    queryParams.push(start_date);
  }

  if (end_date) {
    whereConditions.push('rc.end_date <= ?');
    queryParams.push(end_date);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Count total records
  const countResult = await query(
    `SELECT COUNT(*) as total FROM rental_contracts rc ${whereClause}`,
    queryParams
  );
  const total = countResult[0].total;

  // Get contracts with joins
  const contracts = await query(
    `SELECT 
      rc.*,
      r.room_number,
      r.floor,
      r.area,
      r.base_price,
      t.full_name as tenant_name,
      t.phone as tenant_phone,
      t.email as tenant_email,
      t.id_card as tenant_id_card
    FROM rental_contracts rc
    LEFT JOIN rooms r ON rc.room_id = r.id
    LEFT JOIN tenants t ON rc.tenant_id = t.id
    ${whereClause}
    ORDER BY rc.created_at DESC
    LIMIT ? OFFSET ?`,
    [...queryParams, parseInt(limit), (page - 1) * limit]
  );

  // Get statistics - FIX: use backticks for terminated
  const stats = await query(
    `SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'expired' THEN 1 ELSE 0 END) as expired,
      SUM(CASE WHEN status = 'terminated' THEN 1 ELSE 0 END) as \`terminated\`
    FROM rental_contracts`
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: contracts.map(contract => ({
      id: contract.id,
      contract_number: contract.contract_number,
      room_id: contract.room_id,
      tenant_id: contract.tenant_id,
      start_date: contract.start_date,
      end_date: contract.end_date,
      monthly_rent: contract.monthly_rent,
      deposit_amount: contract.deposit_amount,
      payment_day: contract.payment_day,
      status: contract.status,
      notes: contract.notes,
      created_by: contract.created_by,
      created_at: contract.created_at,
      updated_at: contract.updated_at,
      room: {
        id: contract.room_id,
        room_number: contract.room_number,
        floor: contract.floor,
        area: contract.area,
        base_price: contract.base_price
      },
      tenant: {
        id: contract.tenant_id,
        full_name: contract.tenant_name,
        phone: contract.tenant_phone,
        email: contract.tenant_email,
        id_card: contract.tenant_id_card
      }
    })),
    pagination: {
      current: parseInt(page),
      pageSize: parseInt(limit),
      total: total,
      totalPages: Math.ceil(total / limit)
    },
    statistics: {
      total: stats[0].total,
      active: stats[0].active || 0,
      pending: stats[0].pending || 0,
      expired: stats[0].expired || 0,
      terminated: stats[0].terminated || 0
    }
  });
});

// Get contract by ID
const getContractById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const contracts = await query(
    `SELECT 
      rc.*,
      r.room_number,
      r.floor,
      r.area,
      r.base_price,
      r.status as room_status,
      t.full_name as tenant_name,
      t.phone as tenant_phone,
      t.email as tenant_email,
      t.id_card as tenant_id_card,
      t.permanent_address as tenant_address
    FROM rental_contracts rc
    LEFT JOIN rooms r ON rc.room_id = r.id
    LEFT JOIN tenants t ON rc.tenant_id = t.id
    WHERE rc.id = ?`,
    [id]
  );

  if (contracts.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Contract not found',
    });
  }

  const contract = contracts[0];

  // Get payment history
  const payments = await query(
    `SELECT 
      p.*,
      i.invoice_number,
      i.month,
      i.year
    FROM payments p
    JOIN invoices i ON p.invoice_id = i.id
    WHERE i.contract_id = ?
    ORDER BY p.payment_date DESC
    LIMIT 10`,
    [id]
  );

  // Get invoices
  const invoices = await query(
    `SELECT * FROM invoices 
    WHERE contract_id = ? 
    ORDER BY year DESC, month DESC 
    LIMIT 12`,
    [id]
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: {
      id: contract.id,
      contract_number: contract.contract_number,
      room_id: contract.room_id,
      tenant_id: contract.tenant_id,
      start_date: contract.start_date,
      end_date: contract.end_date,
      monthly_rent: contract.monthly_rent,
      deposit_amount: contract.deposit_amount,
      payment_day: contract.payment_day,
      status: contract.status,
      notes: contract.notes,
      created_by: contract.created_by,
      created_at: contract.created_at,
      updated_at: contract.updated_at,
      room: {
        id: contract.room_id,
        room_number: contract.room_number,
        floor: contract.floor,
        area: contract.area,
        base_price: contract.base_price,
        status: contract.room_status
      },
      tenant: {
        id: contract.tenant_id,
        full_name: contract.tenant_name,
        phone: contract.tenant_phone,
        email: contract.tenant_email,
        id_card: contract.tenant_id_card,
        address: contract.tenant_address
      },
      payments: payments || [],
      invoices: invoices || []
    },
  });
});

// Create contract
const createContract = asyncHandler(async (req, res) => {
  const {
    room_id,
    tenant_id,
    start_date,
    end_date,
    monthly_rent,
    deposit_amount,
    payment_day = 5,
    notes
  } = req.body;

  // Check if room is available
  const rooms = await query(
    'SELECT id, status FROM rooms WHERE id = ? AND status = ?',
    [room_id, 'available']
  );

  if (rooms.length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Room is not available',
    });
  }

  // Check if tenant already has active contract
  const existingContracts = await query(
    'SELECT id FROM rental_contracts WHERE tenant_id = ? AND status = ?',
    [tenant_id, 'active']
  );

  if (existingContracts.length > 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Tenant already has an active contract',
    });
  }

  // Generate contract number
  const year = dayjs().year();
  const month = String(dayjs().month() + 1).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  const contract_number = `CTR-${year}${month}-${random}`;

  // Create contract
  const result = await query(
    `INSERT INTO rental_contracts 
    (contract_number, room_id, tenant_id, start_date, end_date, 
     monthly_rent, deposit_amount, payment_day, status, notes, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      contract_number,
      room_id,
      tenant_id,
      start_date,
      end_date || null,
      monthly_rent,
      deposit_amount,
      payment_day,
      'pending',
      notes || null,
      req.user ? req.user.id : 1
    ]
  );

  // Update room status to occupied if contract starts today or in the past
  if (dayjs(start_date).isSameOrBefore(dayjs(), 'day')) {
    await query(
      'UPDATE rooms SET status = ?, current_occupants = current_occupants + 1 WHERE id = ?',
      ['occupied', room_id]
    );
    
    // Update contract status to active
    await query(
      'UPDATE rental_contracts SET status = ? WHERE id = ?',
      ['active', result.insertId]
    );
  }

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Contract created successfully',
    data: {
      id: result.insertId,
      contract_number
    },
  });
});

// Update contract
const updateContract = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  // Check if contract exists
  const contracts = await query(
    'SELECT id, status FROM rental_contracts WHERE id = ?',
    [id]
  );
  
  if (contracts.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Contract not found',
    });
  }

  // Don't allow updating terminated contracts
  if (contracts[0].status === 'terminated') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Cannot update terminated contract',
    });
  }

  // Build update query
  const updateFields = [];
  const updateValues = [];

  const allowedFields = [
    'end_date', 'monthly_rent', 'deposit_amount', 
    'payment_day', 'notes'
  ];

  Object.keys(updates).forEach(key => {
    if (allowedFields.includes(key) && updates[key] !== undefined) {
      updateFields.push(`${key} = ?`);
      updateValues.push(updates[key]);
    }
  });

  if (updateFields.length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'No valid fields to update',
    });
  }

  updateValues.push(id);

  await query(
    `UPDATE rental_contracts SET ${updateFields.join(', ')} WHERE id = ?`,
    updateValues
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Contract updated successfully',
  });
});

// Update contract status
const updateContractStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['pending', 'active', 'expired', 'terminated'];
  if (!validStatuses.includes(status)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Invalid contract status',
    });
  }

  // Get contract details
  const contracts = await query(
    'SELECT room_id, status as current_status FROM rental_contracts WHERE id = ?',
    [id]
  );

  if (contracts.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Contract not found',
    });
  }

  const contract = contracts[0];

  // Update contract status
  await query(
    'UPDATE rental_contracts SET status = ? WHERE id = ?',
    [status, id]
  );

  // Update room status based on contract status
  if (status === 'active' && contract.current_status !== 'active') {
    // Contract activated - mark room as occupied
    await query(
      'UPDATE rooms SET status = ?, current_occupants = current_occupants + 1 WHERE id = ?',
      ['occupied', contract.room_id]
    );
  } else if ((status === 'terminated' || status === 'expired') && contract.current_status === 'active') {
    // Contract ended - mark room as available
    await query(
      'UPDATE rooms SET status = ?, current_occupants = GREATEST(current_occupants - 1, 0) WHERE id = ?',
      ['available', contract.room_id]
    );
  }

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Contract status updated successfully',
  });
});

// Renew contract
const renewContract = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { end_date, monthly_rent } = req.body;

  if (!end_date) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'New end date is required',
    });
  }

  // Get contract
  const contracts = await query(
    'SELECT * FROM rental_contracts WHERE id = ? AND status = ?',
    [id, 'active']
  );

  if (contracts.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Active contract not found',
    });
  }

  const updateData = {
    end_date,
    monthly_rent: monthly_rent || contracts[0].monthly_rent
  };

  await query(
    'UPDATE rental_contracts SET end_date = ?, monthly_rent = ? WHERE id = ?',
    [updateData.end_date, updateData.monthly_rent, id]
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Contract renewed successfully',
  });
});

// Terminate contract
const terminateContract = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { termination_date, reason } = req.body;

  // Get contract
  const contracts = await query(
    'SELECT room_id FROM rental_contracts WHERE id = ? AND status = ?',
    [id, 'active']
  );

  if (contracts.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Active contract not found',
    });
  }

  // Update contract
  const terminationNote = `\nTerminated: ${reason || 'No reason provided'}`;
  await query(
    'UPDATE rental_contracts SET status = ?, end_date = ?, notes = CONCAT(IFNULL(notes, ""), ?) WHERE id = ?',
    ['terminated', termination_date || dayjs().format('YYYY-MM-DD'), terminationNote, id]
  );

  // Update room status
  await query(
    'UPDATE rooms SET status = ?, current_occupants = GREATEST(current_occupants - 1, 0) WHERE id = ?',
    ['available', contracts[0].room_id]
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Contract terminated successfully',
  });
});

// Delete contract
const deleteContract = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Only allow deleting pending contracts
  const contracts = await query(
    'SELECT id FROM rental_contracts WHERE id = ? AND status = ?',
    [id, 'pending']
  );

  if (contracts.length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Can only delete pending contracts',
    });
  }

  await query('DELETE FROM rental_contracts WHERE id = ?', [id]);

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Contract deleted successfully',
  });
});

module.exports = {
  getAllContracts,
  getContractById,
  createContract,
  updateContract,
  updateContractStatus,
  renewContract,
  terminateContract,
  deleteContract,
};