// src/controllers/roomController.js - COMPLETE FIXED VERSION
const { query, querySimple } = require('../config/database');
const { HTTP_STATUS, ROOM_STATUS } = require('../utils/constants');
const { asyncHandler } = require('../utils/helpers');

// Get all rooms - FULLY FIXED VERSION
const getAllRooms = asyncHandler(async (req, res) => {
  // Parse query parameters
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const { status, room_type, floor, min_price, max_price, search } = req.query;
  
  // Calculate offset
  const offset = (page - 1) * limit;

  try {
    // Build WHERE conditions
    let whereConditions = [];
    let queryParams = [];

    if (status) {
      whereConditions.push('status = ?');
      queryParams.push(status);
    }

    if (room_type) {
      whereConditions.push('room_type = ?');
      queryParams.push(room_type);
    }

    if (floor) {
      whereConditions.push('floor = ?');
      queryParams.push(parseInt(floor));
    }

    if (min_price) {
      whereConditions.push('base_price >= ?');
      queryParams.push(parseFloat(min_price));
    }

    if (max_price) {
      whereConditions.push('base_price <= ?');
      queryParams.push(parseFloat(max_price));
    }

    if (search) {
      whereConditions.push('(room_number LIKE ? OR description LIKE ?)');
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = whereConditions.length > 0 
      ? 'WHERE ' + whereConditions.join(' AND ') 
      : '';

    // Get total count
    let countSql = `SELECT COUNT(*) as total FROM rooms ${whereClause}`;
    const countResult = await querySimple(countSql, queryParams);
    const total = countResult[0]?.total || 0;

    // Get rooms - using template literal for LIMIT/OFFSET to avoid the issue
    let roomsSql = `
      SELECT * FROM rooms 
      ${whereClause}
      ORDER BY room_number
      LIMIT ${limit} OFFSET ${offset}
    `;
    
    const rooms = await querySimple(roomsSql, queryParams);

    // Parse amenities JSON
    rooms.forEach(room => {
      if (room.amenities) {
        try {
          room.amenities = JSON.parse(room.amenities);
        } catch (e) {
          room.amenities = [];
        }
      }
    });

    // Send response
    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: rooms,
      pagination: {
        total: parseInt(total),
        page: page,
        limit: limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Error in getAllRooms:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch rooms',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get available rooms (no auth required)
const getAvailableRooms = asyncHandler(async (req, res) => {
  try {
    const rooms = await querySimple(
      `SELECT 
        r.id,
        r.room_number,
        r.floor,
        r.area,
        r.room_type,
        r.base_price,
        r.max_occupants,
        r.amenities,
        r.description,
        b.name as building_name
      FROM rooms r
      LEFT JOIN buildings b ON r.building_id = b.id
      WHERE r.status = ?
      ORDER BY r.room_number`,
      [ROOM_STATUS.AVAILABLE]
    );

    // Parse amenities JSON
    rooms.forEach(room => {
      if (room.amenities) {
        try {
          room.amenities = JSON.parse(room.amenities);
        } catch (e) {
          room.amenities = [];
        }
      }
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: rooms,
      total: rooms.length
    });
  } catch (error) {
    console.error('Error in getAvailableRooms:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch available rooms'
    });
  }
});

// Get room by ID
const getRoomById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const rooms = await querySimple(
      `SELECT 
        r.*,
        b.name as building_name,
        b.address as building_address
      FROM rooms r
      LEFT JOIN buildings b ON r.building_id = b.id
      WHERE r.id = ?`,
      [id]
    );

    if (rooms.length === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Room not found',
      });
    }

    const room = rooms[0];

    // Parse amenities JSON
    if (room.amenities) {
      try {
        room.amenities = JSON.parse(room.amenities);
      } catch (e) {
        room.amenities = [];
      }
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: room,
    });
  } catch (error) {
    console.error('Error in getRoomById:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch room details'
    });
  }
});

// Create new room
const createRoom = asyncHandler(async (req, res) => {
  const {
    building_id = null,
    room_number,
    floor,
    area,
    room_type,
    base_price,
    max_occupants = 2,
    amenities = [],
    description = null,
  } = req.body;

  try {
    // Check if room number already exists
    const existingRooms = await querySimple(
      'SELECT id FROM rooms WHERE room_number = ?',
      [room_number]
    );

    if (existingRooms.length > 0) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Room number already exists',
      });
    }

    // Create room
    const result = await querySimple(
      `INSERT INTO rooms 
      (building_id, room_number, floor, area, room_type, base_price, max_occupants, amenities, description, status, current_occupants) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        building_id,
        room_number,
        floor,
        area,
        room_type,
        base_price,
        max_occupants,
        JSON.stringify(amenities),
        description,
        ROOM_STATUS.AVAILABLE,
        0
      ]
    );

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Room created successfully',
      data: {
        id: result.insertId,
        room_number,
        floor,
        area,
        room_type,
        base_price,
        status: ROOM_STATUS.AVAILABLE
      },
    });
  } catch (error) {
    console.error('Error in createRoom:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to create room',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update room
const updateRoom = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    // Check if room exists
    const rooms = await querySimple('SELECT id FROM rooms WHERE id = ?', [id]);
    
    if (rooms.length === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Room not found',
      });
    }

    // Build update query
    const updateFields = [];
    const updateValues = [];
    
    const allowedFields = [
      'building_id', 'room_number', 'floor', 'area', 
      'room_type', 'base_price', 'status', 'max_occupants', 
      'current_occupants', 'amenities', 'description'
    ];

    Object.keys(updates).forEach(key => {
      if (allowedFields.includes(key) && updates[key] !== undefined) {
        if (key === 'amenities') {
          updateFields.push(`${key} = ?`);
          updateValues.push(JSON.stringify(updates[key]));
        } else {
          updateFields.push(`${key} = ?`);
          updateValues.push(updates[key]);
        }
      }
    });

    if (updateFields.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'No valid fields to update',
      });
    }

    updateValues.push(id);

    await querySimple(
      `UPDATE rooms SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated room
    const updatedRooms = await querySimple('SELECT * FROM rooms WHERE id = ?', [id]);
    const updatedRoom = updatedRooms[0];
    
    if (updatedRoom.amenities) {
      try {
        updatedRoom.amenities = JSON.parse(updatedRoom.amenities);
      } catch (e) {
        updatedRoom.amenities = [];
      }
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Room updated successfully',
      data: updatedRoom
    });
  } catch (error) {
    console.error('Error in updateRoom:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to update room'
    });
  }
});

// Delete room
const deleteRoom = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    // Check if room has active contracts
    const contracts = await querySimple(
      'SELECT id FROM rental_contracts WHERE room_id = ? AND status = "active"',
      [id]
    );

    if (contracts.length > 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Cannot delete room with active contracts',
      });
    }

    const result = await querySimple('DELETE FROM rooms WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Room not found',
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Room deleted successfully',
    });
  } catch (error) {
    console.error('Error in deleteRoom:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to delete room'
    });
  }
});

// Update room status
const updateRoomStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    if (!Object.values(ROOM_STATUS).includes(status)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Invalid room status',
      });
    }

    const result = await querySimple(
      'UPDATE rooms SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Room not found',
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Room status updated successfully',
      data: { id, status }
    });
  } catch (error) {
    console.error('Error in updateRoomStatus:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to update room status'
    });
  }
});

// Get room statistics
const getRoomStatistics = asyncHandler(async (req, res) => {
  try {
    const stats = await querySimple(`
      SELECT 
        COUNT(*) as total_rooms,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available_rooms,
        SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied_rooms,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) as maintenance_rooms,
        SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) as reserved_rooms,
        AVG(base_price) as average_price,
        MIN(base_price) as min_price,
        MAX(base_price) as max_price
      FROM rooms
    `);

    const occupancyRate = stats[0].total_rooms > 0 
      ? (stats[0].occupied_rooms / stats[0].total_rooms * 100).toFixed(2)
      : 0;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        ...stats[0],
        occupancy_rate: parseFloat(occupancyRate),
      },
    });
  } catch (error) {
    console.error('Error in getRoomStatistics:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Failed to fetch room statistics'
    });
  }
});

module.exports = {
  getAllRooms,
  getAvailableRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  updateRoomStatus,
  getRoomStatistics,
};