# 🚀 Backend API Testing & Frontend Integration Guide

## 📋 Checklist Setup Backend

### 1. Cấu trúc thư mục đã tạo
```
house-rental-backend/
├── src/
│   ├── config/
│   │   ├── database.js ✅
│   │   └── config.js ✅
│   ├── controllers/
│   │   ├── authController.js ✅
│   │   ├── roomController.js ✅
│   │   ├── tenantController.js ✅
│   │   ├── invoiceController.js ✅
│   │   └── dashboardController.js ✅
│   ├── middleware/
│   │   ├── auth.js ✅
│   │   ├── validation.js ✅
│   │   ├── errorHandler.js ✅
│   │   └── upload.js ✅
│   ├── routes/
│   │   ├── index.js ✅
│   │   ├── authRoutes.js ✅
│   │   ├── roomRoutes.js ✅
│   │   ├── tenantRoutes.js ✅
│   │   ├── invoiceRoutes.js ✅
│   │   └── dashboardRoutes.js ✅
│   ├── utils/
│   │   ├── constants.js ✅
│   │   └── helpers.js ✅
│   └── app.js ✅
├── uploads/
│   ├── avatars/
│   ├── rooms/
│   └── documents/
├── logs/
├── .env
├── .gitignore
├── server.js ✅
└── package.json
```

### 2. Start Backend Server
```bash
cd house-rental-backend

# Install dependencies nếu chưa
npm install

# Create upload folders
mkdir -p uploads/avatars uploads/rooms uploads/documents

# Start development server
npm run dev

# Server sẽ chạy tại: http://localhost:3001
```

## 🧪 Test API với Postman/Thunder Client

### 1. Import Collection
Tạo file `postman_collection.json`:

```json
{
  "info": {
    "name": "House Rental API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3001/api"
    },
    {
      "key": "token",
      "value": ""
    }
  ]
}
```

### 2. Test Authentication

#### Register
```http
POST http://localhost:3001/api/auth/register
Content-Type: application/json

{
  "username": "admin",
  "email": "admin@houserental.com",
  "password": "admin123",
  "full_name": "System Admin",
  "phone": "0901234567",
  "role": "admin"
}
```

#### Login
```http
POST http://localhost:3001/api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@houserental.com",
      "full_name": "System Admin",
      "role": "admin"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 3. Test Protected Routes

#### Get Dashboard Statistics
```http
GET http://localhost:3001/api/dashboard/statistics
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### Create Room
```http
POST http://localhost:3001/api/rooms
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: application/json

{
  "room_number": "P101",
  "floor": 1,
  "area": 25,
  "room_type": "single",
  "base_price": 3500000,
  "max_occupants": 2,
  "amenities": ["Máy lạnh", "Wifi", "Tủ lạnh"],
  "description": "Phòng view đẹp, thoáng mát"
}
```

## 🔗 Frontend Integration

### 1. Create API Service Files

#### src/services/api.ts
```typescript
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

#### src/services/authService.ts
```typescript
import api from './api';
import { LoginCredentials, AuthResponse, User } from '@/types';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post('/auth/login', credentials);
    
    // Save token and user to localStorage
    if (response.data.success) {
      localStorage.setItem('token', response.data.data.accessToken);
      localStorage.setItem('user', JSON.stringify(response.data.data.user));
    }
    
    return response.data.data;
  },

  async register(userData: any): Promise<AuthResponse> {
    const response = await api.post('/auth/register', userData);
    return response.data.data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  async getProfile(): Promise<User> {
    const response = await api.get('/auth/profile');
    return response.data.data;
  },

  async changePassword(data: any): Promise<void> {
    await api.post('/auth/change-password', data);
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  },
};
```

#### src/services/roomService.ts
```typescript
import api from './api';
import { Room } from '@/types';

export const roomService = {
  async getAllRooms(params?: any): Promise<any> {
    const response = await api.get('/rooms', { params });
    return response.data;
  },

  async getRoomById(id: number): Promise<Room> {
    const response = await api.get(`/rooms/${id}`);
    return response.data.data;
  },

  async createRoom(roomData: any): Promise<Room> {
    const response = await api.post('/rooms', roomData);
    return response.data.data;
  },

  async updateRoom(id: number, roomData: any): Promise<void> {
    await api.put(`/rooms/${id}`, roomData);
  },

  async deleteRoom(id: number): Promise<void> {
    await api.delete(`/rooms/${id}`);
  },

  async getRoomStatistics(): Promise<any> {
    const response = await api.get('/rooms/statistics');
    return response.data.data;
  },
};
```

### 2. Update Login Page to Use API

```typescript
// src/pages/Login/index.tsx
import React from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { authService } from '@/services/authService';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  const onFinish = async (values: any) => {
    try {
      setLoading(true);
      await authService.login(values);
      message.success('Đăng nhập thành công!');
      navigate('/dashboard');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Đăng nhập thất bại!');
    } finally {
      setLoading(false);
    }
  };

  // ... rest of component
};
```

### 3. Update Dashboard to Fetch Real Data

```typescript
// src/pages/Dashboard/index.tsx
import React, { useEffect, useState } from 'react';
import { dashboardService } from '@/services/dashboardService';

const Dashboard: React.FC = () => {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const stats = await dashboardService.getStatistics();
      setStatistics(stats);
    } catch (error) {
      message.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // ... rest of component
};
```

## 🔍 Debug Tips

### 1. Check Backend Logs
```bash
# Xem logs trong terminal running server
# Hoặc check file logs/app.log
```

### 2. Test Database Connection
```bash
# MySQL command line
mysql -u root -p
USE house_rental_db;
SELECT * FROM users;
SELECT * FROM rooms;
```

### 3. Common Issues & Solutions

#### CORS Error
```javascript
// Đã config trong app.js nhưng nếu vẫn lỗi, check:
// 1. Frontend URL trong .env
// 2. Restart backend server
```

#### Token Expired
```javascript
// Implement refresh token logic
if (error.response?.status === 401 && error.response?.data?.message === 'Token expired') {
  // Call refresh token API
  const newToken = await authService.refreshToken();
  // Retry request
}
```

#### Database Connection Failed
```bash
# Check MySQL service
sudo service mysql status
sudo service mysql start

# Check credentials in .env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=house_rental_db
```

## 📊 Sample Data Script

```sql
-- Insert sample data
USE house_rental_db;

-- Sample rooms
INSERT INTO rooms (room_number, floor, area, room_type, base_price, status) VALUES
('P101', 1, 25, 'single', 3500000, 'available'),
('P102', 1, 30, 'double', 4200000, 'occupied'),
('P103', 1, 35, 'studio', 5000000, 'available'),
('P201', 2, 25, 'single', 3500000, 'occupied'),
('P202', 2, 30, 'double', 4200000, 'maintenance');

-- Sample tenants
INSERT INTO tenants (full_name, id_card, phone, email) VALUES
('Nguyễn Văn A', '001234567890', '0901234567', 'vana@email.com'),
('Trần Thị B', '001234567891', '0901234568', 'thib@email.com');

-- Sample utility settings
INSERT INTO utility_settings (utility_type, unit, price_per_unit, effective_date) VALUES
('electricity', 'kWh', 3500, '2024-01-01'),
('water', 'm3', 15000, '2024-01-01');
```

## ✅ Final Checklist

- [ ] Backend server running on port 3001
- [ ] MySQL database created and schema imported
- [ ] Environment variables configured
- [ ] Can register/login via API
- [ ] Protected routes working with token
- [ ] Frontend connected to backend API
- [ ] CORS configured properly
- [ ] Error handling working

## 🎉 Complete!

Your backend API is now ready and integrated with the frontend!

Next steps:
1. Implement remaining API endpoints
2. Add file upload for room images
3. Implement email notifications
4. Add data validation and sanitization
5. Setup production deployment