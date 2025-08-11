// src/controllers/dashboardController.js - FIXED VERSION
const { query, querySimple } = require('../config/database');
const { HTTP_STATUS } = require('../utils/constants');
const { asyncHandler } = require('../utils/helpers');
const dayjs = require('dayjs');

// Get dashboard statistics
const getStatistics = asyncHandler(async (req, res) => {
  try {
    // Room statistics
    const roomStats = await querySimple(`
      SELECT 
        COUNT(*) as total_rooms,
        SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied_rooms,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available_rooms,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) as maintenance_rooms
      FROM rooms
    `);

    // Tenant statistics
    const tenantStats = await querySimple(`
      SELECT COUNT(*) as total_tenants
      FROM tenants
      WHERE is_active = true
    `);

    // Current month revenue
    const currentMonth = dayjs().format('MM');
    const currentYear = dayjs().format('YYYY');
    
    const revenueStats = await querySimple(
      `SELECT 
        COUNT(*) as total_invoices,
        SUM(total_amount) as total_revenue,
        SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid_amount,
        SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END) as pending_amount,
        SUM(CASE WHEN status = 'overdue' THEN total_amount ELSE 0 END) as overdue_amount
      FROM invoices
      WHERE month = ? AND year = ?`,
      [parseInt(currentMonth), parseInt(currentYear)]
    );

    // Maintenance requests
    const maintenanceStats = await querySimple(`
      SELECT 
        COUNT(*) as total_requests,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_requests,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress_requests
      FROM maintenance_requests
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    // Expiring contracts (within 30 days)
    const expiringContracts = await querySimple(`
      SELECT COUNT(*) as count
      FROM rental_contracts
      WHERE status = 'active' 
      AND end_date BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 30 DAY)
    `);

    // Calculate occupancy rate
    const occupancyRate = roomStats[0].total_rooms > 0
      ? (roomStats[0].occupied_rooms / roomStats[0].total_rooms * 100).toFixed(2)
      : 0;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        rooms: roomStats[0],
        tenants: tenantStats[0],
        revenue: revenueStats[0],
        maintenance: maintenanceStats[0],
        expiring_contracts: expiringContracts[0].count,
        occupancy_rate: parseFloat(occupancyRate),
      },
    });
  } catch (error) {
    console.error('Error in getStatistics:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get revenue data for charts
const getRevenueData = asyncHandler(async (req, res) => {
  const { period = 'monthly', year = dayjs().year() } = req.query;
  const yearNum = parseInt(year);

  try {
    let revenueData;

    if (period === 'monthly') {
      // Get monthly revenue for the year
      revenueData = await querySimple(
        `SELECT 
          month,
          year,
          SUM(total_amount) as total_revenue,
          SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid_amount,
          SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END) as pending_amount,
          COUNT(*) as invoice_count
        FROM invoices
        WHERE year = ?
        GROUP BY year, month
        ORDER BY month`,
        [yearNum]
      );
    } else if (period === 'daily') {
      // Get daily revenue for current month
      const currentMonth = parseInt(dayjs().format('MM'));
      revenueData = await querySimple(
        `SELECT 
          DATE(invoice_date) as date,
          SUM(total_amount) as total_revenue,
          SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid_amount,
          COUNT(*) as invoice_count
        FROM invoices
        WHERE month = ? AND year = ?
        GROUP BY DATE(invoice_date)
        ORDER BY date`,
        [currentMonth, yearNum]
      );
    } else {
      // Get yearly revenue
      revenueData = await querySimple(`
        SELECT 
          year,
          SUM(total_amount) as total_revenue,
          SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid_amount,
          COUNT(*) as invoice_count
        FROM invoices
        GROUP BY year
        ORDER BY year DESC
        LIMIT 5
      `);
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: revenueData,
    });
  } catch (error) {
    console.error('Error in getRevenueData:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch revenue data',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get recent activities - FIXED VERSION
const getRecentActivities = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;
  const limitNum = parseInt(limit) || 10;

  try {
    // Recent payments - Using template literal for LIMIT
    const recentPaymentsSql = `
      SELECT 
        p.id,
        p.amount,
        p.payment_date,
        p.payment_method,
        i.invoice_number,
        r.room_number,
        t.full_name as tenant_name
      FROM payments p
      JOIN invoices i ON p.invoice_id = i.id
      JOIN rooms r ON i.room_id = r.id
      JOIN tenants t ON i.tenant_id = t.id
      ORDER BY p.payment_date DESC
      LIMIT ${limitNum}
    `;
    const recentPayments = await querySimple(recentPaymentsSql);

    // Recent maintenance requests - Using template literal for LIMIT
    const recentMaintenanceSql = `
      SELECT 
        m.id,
        m.title,
        m.priority,
        m.status,
        m.created_at,
        r.room_number
      FROM maintenance_requests m
      JOIN rooms r ON m.room_id = r.id
      ORDER BY m.created_at DESC
      LIMIT ${limitNum}
    `;
    const recentMaintenance = await querySimple(recentMaintenanceSql);

    // Recent contracts - Using template literal for LIMIT
    const recentContractsSql = `
      SELECT 
        rc.id,
        rc.contract_number,
        rc.start_date,
        rc.status,
        r.room_number,
        t.full_name as tenant_name
      FROM rental_contracts rc
      JOIN rooms r ON rc.room_id = r.id
      JOIN tenants t ON rc.tenant_id = t.id
      ORDER BY rc.created_at DESC
      LIMIT ${limitNum}
    `;
    const recentContracts = await querySimple(recentContractsSql);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        recent_payments: recentPayments,
        recent_maintenance: recentMaintenance,
        recent_contracts: recentContracts,
      },
    });
  } catch (error) {
    console.error('Error in getRecentActivities:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch recent activities',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get occupancy statistics
const getOccupancyStats = asyncHandler(async (req, res) => {
  try {
    // Get occupancy by room type
    const occupancyByType = await querySimple(`
      SELECT 
        room_type,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied,
        ROUND(SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as occupancy_rate
      FROM rooms
      GROUP BY room_type
    `);

    // Get occupancy by floor
    const occupancyByFloor = await querySimple(`
      SELECT 
        floor,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied,
        ROUND(SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as occupancy_rate
      FROM rooms
      GROUP BY floor
      ORDER BY floor
    `);

    // Get monthly occupancy trend (last 6 months)
    const monthlyTrend = await querySimple(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as contracts_created
      FROM rental_contracts
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month
    `);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        by_type: occupancyByType,
        by_floor: occupancyByFloor,
        monthly_trend: monthlyTrend,
      },
    });
  } catch (error) {
    console.error('Error in getOccupancyStats:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch occupancy statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get financial summary
const getFinancialSummary = asyncHandler(async (req, res) => {
  const { month = dayjs().format('MM'), year = dayjs().format('YYYY') } = req.query;
  const monthNum = parseInt(month);
  const yearNum = parseInt(year);

  try {
    // Revenue summary
    const revenue = await querySimple(
      `SELECT 
        COUNT(*) as total_invoices,
        SUM(room_charge) as room_revenue,
        SUM(electricity_charge) as electricity_revenue,
        SUM(water_charge) as water_revenue,
        SUM(other_charges) as other_revenue,
        SUM(total_amount) as total_revenue,
        SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as collected,
        SUM(CASE WHEN status IN ('pending', 'partial') THEN total_amount ELSE 0 END) as outstanding
      FROM invoices
      WHERE month = ? AND year = ?`,
      [monthNum, yearNum]
    );

    // Expense summary (if expenses table exists)
    let expenses = [{ total_expenses: 0 }];
    try {
      expenses = await querySimple(
        `SELECT 
          SUM(amount) as total_expenses
        FROM expenses
        WHERE MONTH(expense_date) = ? AND YEAR(expense_date) = ?`,
        [monthNum, yearNum]
      );
    } catch (e) {
      // Expenses table might not exist
      console.log('Expenses table not found or empty');
    }

    // Calculate profit
    const totalRevenue = revenue[0].collected || 0;
    const totalExpenses = expenses[0].total_expenses || 0;
    const profit = totalRevenue - totalExpenses;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        month: monthNum,
        year: yearNum,
        revenue: revenue[0],
        expenses: totalExpenses,
        profit: profit,
        profit_margin: totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(2) : 0,
      },
    });
  } catch (error) {
    console.error('Error in getFinancialSummary:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch financial summary',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = {
  getStatistics,
  getRevenueData,
  getRecentActivities,
  getOccupancyStats,
  getFinancialSummary,
};