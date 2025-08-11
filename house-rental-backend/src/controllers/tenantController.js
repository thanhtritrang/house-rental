// src/controllers/tenantController.js - Tenant Controller
const { query } = require('../config/database');
const { HTTP_STATUS } = require('../utils/constants');
const { asyncHandler, paginate, buildPaginationResponse } = require('../utils/helpers');

// Get all tenants
const getAllTenants = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, is_active } = req.query;

  // Build WHERE clause
  let whereConditions = [];
  let queryParams = [];

  if (is_active !== undefined) {
    whereConditions.push('t.is_active = ?');
    queryParams.push(is_active === 'true' ? 1 : 0);
  }

  if (search) {
    whereConditions.push('(t.full_name LIKE ? OR t.phone LIKE ? OR t.id_card LIKE ?)');
    queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Get total count
  const [{ total }] = await query(
    `SELECT COUNT(*) as total FROM tenants t ${whereClause}`,
    queryParams
  );

  // Get tenants with pagination
  const { offset, limit: pageSize } = paginate(page, limit);
  const tenants = await query(
    `SELECT 
      t.*,
      rc.room_id,
      r.room_number,
      rc.start_date as contract_start,
      rc.end_date as contract_end,
      rc.status as contract_status
    FROM tenants t
    LEFT JOIN rental_contracts rc ON t.id = rc.tenant_id AND rc.status = 'active'
    LEFT JOIN rooms r ON rc.room_id = r.id
    ${whereClause}
    ORDER BY t.created_at DESC
    LIMIT ? OFFSET ?`,
    [...queryParams, pageSize, offset]
  );

  const response = buildPaginationResponse(tenants, total, page, limit);

  res.status(HTTP_STATUS.OK).json({
    success: true,
    ...response,
  });
});

// Get tenant by ID
const getTenantById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const tenants = await query(
    `SELECT t.*, u.username, u.email as user_email
    FROM tenants t
    LEFT JOIN users u ON t.user_id = u.id
    WHERE t.id = ?`,
    [id]
  );

  if (tenants.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Tenant not found',
    });
  }

  const tenant = tenants[0];

  // Get rental history
  const rentalHistory = await query(
    `SELECT 
      rc.*,
      r.room_number,
      r.base_price
    FROM rental_contracts rc
    JOIN rooms r ON rc.room_id = r.id
    WHERE rc.tenant_id = ?
    ORDER BY rc.created_at DESC`,
    [id]
  );

  tenant.rental_history = rentalHistory;

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: tenant,
  });
});

// Create tenant
const createTenant = asyncHandler(async (req, res) => {
  const {
    full_name,
    id_card,
    phone,
    email,
    date_of_birth,
    gender,
    permanent_address,
    emergency_contact,
    emergency_phone,
    occupation,
    workplace,
  } = req.body;

  // Check if ID card already exists
  const existing = await query(
    'SELECT id FROM tenants WHERE id_card = ?',
    [id_card]
  );

  if (existing.length > 0) {
    return res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      message: 'ID card already exists',
    });
  }

  const result = await query(
    `INSERT INTO tenants 
    (full_name, id_card, phone, email, date_of_birth, gender, permanent_address, 
     emergency_contact, emergency_phone, occupation, workplace)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      full_name,
      id_card,
      phone,
      email,
      date_of_birth,
      gender,
      permanent_address,
      emergency_contact,
      emergency_phone,
      occupation,
      workplace,
    ]
  );

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Tenant created successfully',
    data: {
      id: result.insertId,
      full_name,
    },
  });
});

// Update tenant
const updateTenant = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  // Check if tenant exists
  const tenants = await query('SELECT id FROM tenants WHERE id = ?', [id]);
  
  if (tenants.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Tenant not found',
    });
  }

  // Build update query
  const updateFields = [];
  const updateValues = [];

  Object.keys(updates).forEach(key => {
    if (updates[key] !== undefined && key !== 'id') {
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
    `UPDATE tenants SET ${updateFields.join(', ')} WHERE id = ?`,
    updateValues
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Tenant updated successfully',
  });
});

// Delete tenant
const deleteTenant = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if tenant has active contracts
  const contracts = await query(
    'SELECT id FROM rental_contracts WHERE tenant_id = ? AND status = "active"',
    [id]
  );

  if (contracts.length > 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: 'Cannot delete tenant with active contracts',
    });
  }

  // Soft delete - set is_active to false
  const result = await query(
    'UPDATE tenants SET is_active = false WHERE id = ?',
    [id]
  );

  if (result.affectedRows === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'Tenant not found',
    });
  }

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Tenant deleted successfully',
  });
});

module.exports = {
  getAllTenants,
  getTenantById,
  createTenant,
  updateTenant,
  deleteTenant,
};
