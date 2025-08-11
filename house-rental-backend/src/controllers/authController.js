// src/controllers/authController.js - Authentication Controller
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const { HTTP_STATUS, SUCCESS_MESSAGES, ERROR_MESSAGES } = require('../utils/constants');
const { asyncHandler } = require('../utils/helpers');

// Login
const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  // Find user
  const users = await query(
    'SELECT * FROM users WHERE (username = ? OR email = ?) AND is_active = true',
    [username, username]
  );

  if (users.length === 0) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: ERROR_MESSAGES.INVALID_CREDENTIALS,
    });
  }

  const user = users[0];

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  
  if (!isPasswordValid) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: ERROR_MESSAGES.INVALID_CREDENTIALS,
    });
  }

  // Generate tokens
  const accessToken = jwt.sign(
    { userId: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '30d' }
  );

  // Remove password from response
  delete user.password_hash;

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: SUCCESS_MESSAGES.LOGIN_SUCCESS,
    data: {
      user,
      accessToken,
      refreshToken,
    },
  });
});

// Register
const register = asyncHandler(async (req, res) => {
  const { username, email, password, full_name, phone, role = 'user' } = req.body;

  // Check if user exists
  const existingUsers = await query(
    'SELECT id FROM users WHERE username = ? OR email = ?',
    [username, email]
  );

  if (existingUsers.length > 0) {
    return res.status(HTTP_STATUS.CONFLICT).json({
      success: false,
      message: 'Username or email already exists',
    });
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Create user
  const result = await query(
    'INSERT INTO users (username, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)',
    [username, email, passwordHash, full_name, phone, role]
  );

  // Generate token
  const accessToken = jwt.sign(
    { userId: result.insertId, username, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );

  res.status(HTTP_STATUS.CREATED).json({
    success: true,
    message: 'Registration successful',
    data: {
      user: {
        id: result.insertId,
        username,
        email,
        full_name,
        role,
      },
      accessToken,
    },
  });
});

// Logout
const logout = asyncHandler(async (req, res) => {
  // In a real application, you might want to blacklist the token
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: SUCCESS_MESSAGES.LOGOUT_SUCCESS,
  });
});

// Refresh Token
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Refresh token is required',
    });
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
    );

    // Get user
    const users = await query(
      'SELECT id, username, role FROM users WHERE id = ? AND is_active = true',
      [decoded.userId]
    );

    if (users.length === 0) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const user = users[0];

    // Generate new access token
    const newAccessToken = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        accessToken: newAccessToken,
      },
    });
  } catch (error) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: ERROR_MESSAGES.TOKEN_INVALID,
    });
  }
});

// Get Profile
const getProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const users = await query(
    'SELECT id, username, email, full_name, phone, role, created_at FROM users WHERE id = ?',
    [userId]
  );

  if (users.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'User not found',
    });
  }

  res.status(HTTP_STATUS.OK).json({
    success: true,
    data: users[0],
  });
});

// Update Profile
const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { full_name, phone, email } = req.body;

  // Check email uniqueness if changed
  if (email && email !== req.user.email) {
    const existingUsers = await query(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, userId]
    );

    if (existingUsers.length > 0) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Email already in use',
      });
    }
  }

  // Update user
  await query(
    'UPDATE users SET full_name = ?, phone = ?, email = ? WHERE id = ?',
    [full_name, phone, email, userId]
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Profile updated successfully',
  });
});

// Change Password
const changePassword = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const users = await query(
    'SELECT password_hash FROM users WHERE id = ?',
    [userId]
  );

  if (users.length === 0) {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: 'User not found',
    });
  }

  // Verify current password
  const isPasswordValid = await bcrypt.compare(currentPassword, users[0].password_hash);
  
  if (!isPasswordValid) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Current password is incorrect',
    });
  }

  // Hash new password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPassword, salt);

  // Update password
  await query(
    'UPDATE users SET password_hash = ? WHERE id = ?',
    [passwordHash, userId]
  );

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: 'Password changed successfully',
  });
});

module.exports = {
  login,
  register,
  logout,
  refreshToken,
  getProfile,
  updateProfile,
  changePassword,
};