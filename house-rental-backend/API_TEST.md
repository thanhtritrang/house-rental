### API Test Requests for House Rental System
### You can use this file with VS Code REST Client extension or import to Postman

@baseUrl = http://localhost:3001/api
@token = YOUR_ACCESS_TOKEN_HERE

### Health Check
GET http://localhost:3001/health

### =====================
### AUTHENTICATION
### =====================

### Register Admin User
POST {{baseUrl}}/auth/register
Content-Type: application/json

{
  "username": "admin",
  "email": "admin@houserental.com",
  "password": "admin123",
  "full_name": "System Admin",
  "phone": "0901234567",
  "role": "admin"
}

### Login
# @name login
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

### Get Profile
GET {{baseUrl}}/auth/profile
Authorization: Bearer {{token}}

### Change Password
POST {{baseUrl}}/auth/change-password
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "currentPassword": "admin123",
  "newPassword": "newpassword123"
}

### =====================
### ROOMS
### =====================

### Get All Rooms
GET {{baseUrl}}/rooms
Authorization: Bearer {{token}}

### Get Available Rooms (Public)
GET {{baseUrl}}/rooms/available

### Get Room Statistics
GET {{baseUrl}}/rooms/statistics
Authorization: Bearer {{token}}

### Get Room by ID
GET {{baseUrl}}/rooms/1
Authorization: Bearer {{token}}

### Create Room
POST {{baseUrl}}/rooms
Authorization: Bearer {{token}}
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

### Create Another Room
POST {{baseUrl}}/rooms
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "room_number": "P102",
  "floor": 1,
  "area": 30,
  "room_type": "double",
  "base_price": 4200000,
  "max_occupants": 3,
  "amenities": ["Máy lạnh", "Wifi", "Tủ lạnh", "Bếp"],
  "description": "Phòng rộng rãi, có bếp riêng"
}

### Update Room
PUT {{baseUrl}}/rooms/1
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "base_price": 3800000,
  "amenities": ["Máy lạnh", "Wifi", "Tủ lạnh", "Máy nước nóng"],
  "description": "Phòng đã được nâng cấp tiện nghi"
}

### Update Room Status
PATCH {{baseUrl}}/rooms/1/status
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "status": "maintenance"
}

### Delete Room
DELETE {{baseUrl}}/rooms/1
Authorization: Bearer {{token}}

### =====================
### TENANTS
### =====================

### Get All Tenants
GET {{baseUrl}}/tenants
Authorization: Bearer {{token}}

### Create Tenant
POST {{baseUrl}}/tenants
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "full_name": "Nguyễn Văn A",
  "id_card": "001234567890",
  "phone": "0901234567",
  "email": "nguyenvana@email.com",
  "date_of_birth": "1990-01-15",
  "gender": "male",
  "permanent_address": "123 Đường ABC, Quận 1, TP.HCM",
  "emergency_contact": "Nguyễn Thị B",
  "emergency_phone": "0909876543",
  "occupation": "Nhân viên văn phòng",
  "workplace": "Công ty XYZ"
}

### Get Tenant by ID
GET {{baseUrl}}/tenants/1
Authorization: Bearer {{token}}

### Update Tenant
PUT {{baseUrl}}/tenants/1
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "phone": "0901234568",
  "email": "newemail@email.com",
  "workplace": "Công ty ABC"
}

### Delete Tenant (Soft Delete)
DELETE {{baseUrl}}/tenants/1
Authorization: Bearer {{token}}

### =====================
### INVOICES
### =====================

### Get All Invoices
GET {{baseUrl}}/invoices
Authorization: Bearer {{token}}

### Get Invoices with Filters
GET {{baseUrl}}/invoices?status=pending&month=1&year=2024
Authorization: Bearer {{token}}

### Get Invoice by ID
GET {{baseUrl}}/invoices/1
Authorization: Bearer {{token}}

### Create Invoice
POST {{baseUrl}}/invoices
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "contract_id": 1,
  "month": 1,
  "year": 2024,
  "electricity_reading": 150,
  "water_reading": 20,
  "other_charges": 100000,
  "other_charges_description": "Phí vệ sinh",
  "discount": 0,
  "notes": "Hóa đơn tháng 1/2024"
}

### Generate Monthly Invoices for All Active Contracts
POST {{baseUrl}}/invoices/generate-monthly
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "month": 1,
  "year": 2024
}

### Update Invoice
PUT {{baseUrl}}/invoices/1
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "electricity_charge": 525000,
  "water_charge": 300000,
  "notes": "Đã cập nhật số điện nước"
}

### Update Invoice Status
PATCH {{baseUrl}}/invoices/1/status
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "status": "paid"
}

### =====================
### DASHBOARD
### =====================

### Get Dashboard Statistics
GET {{baseUrl}}/dashboard/statistics
Authorization: Bearer {{token}}

### Get Revenue Data (Monthly)
GET {{baseUrl}}/dashboard/revenue?period=monthly&year=2024
Authorization: Bearer {{token}}

### Get Revenue Data (Daily)
GET {{baseUrl}}/dashboard/revenue?period=daily&year=2024
Authorization: Bearer {{token}}

### Get Recent Activities
GET {{baseUrl}}/dashboard/recent-activities?limit=10
Authorization: Bearer {{token}}

### =====================
### SEARCH & FILTER EXAMPLES
### =====================

### Search Rooms
GET {{baseUrl}}/rooms?search=P10&status=available&floor=1
Authorization: Bearer {{token}}

### Filter Rooms by Price Range
GET {{baseUrl}}/rooms?min_price=3000000&max_price=4000000
Authorization: Bearer {{token}}

### Search Tenants
GET {{baseUrl}}/tenants?search=Nguyen&is_active=true
Authorization: Bearer {{token}}

### Get Rooms with Pagination
GET {{baseUrl}}/rooms?page=1&limit=5
Authorization: Bearer {{token}}