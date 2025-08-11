-- =============================================
-- DATABASE SETUP SCRIPT FOR HOUSE RENTAL SYSTEM
-- =============================================

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS house_rental_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE house_rental_db;

-- Drop tables if exists (for fresh install)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS expenses;
DROP TABLE IF EXISTS expense_categories;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS maintenance_requests;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS invoices;
DROP TABLE IF EXISTS utility_readings;
DROP TABLE IF EXISTS utility_settings;
DROP TABLE IF EXISTS rental_contracts;
DROP TABLE IF EXISTS tenants;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS buildings;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- =============================================
-- CREATE TABLES (Using the schema from first artifact)
-- =============================================

-- 1. USERS TABLE
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role ENUM('admin', 'user', 'tenant') DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- 2. BUILDINGS TABLE
CREATE TABLE buildings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    description TEXT,
    total_floors INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. ROOMS TABLE
CREATE TABLE rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    building_id INT,
    room_number VARCHAR(20) NOT NULL,
    floor INT,
    area DECIMAL(10,2),
    room_type ENUM('single', 'double', 'triple', 'studio') DEFAULT 'single',
    base_price DECIMAL(12,2) NOT NULL,
    status ENUM('available', 'occupied', 'maintenance', 'reserved') DEFAULT 'available',
    max_occupants INT DEFAULT 2,
    current_occupants INT DEFAULT 0,
    amenities JSON,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_room_number (room_number)
);

-- 4. TENANTS TABLE
CREATE TABLE tenants (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    id_card VARCHAR(20) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    date_of_birth DATE,
    gender ENUM('male', 'female', 'other'),
    permanent_address TEXT,
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    occupation VARCHAR(100),
    workplace VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_id_card (id_card),
    INDEX idx_phone (phone)
);

-- 5. RENTAL CONTRACTS TABLE
CREATE TABLE rental_contracts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    contract_number VARCHAR(50) UNIQUE NOT NULL,
    room_id INT NOT NULL,
    tenant_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    monthly_rent DECIMAL(12,2) NOT NULL,
    deposit_amount DECIMAL(12,2) NOT NULL,
    payment_day INT DEFAULT 1,
    status ENUM('active', 'expired', 'terminated', 'pending') DEFAULT 'pending',
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date)
);

-- 6. UTILITY SETTINGS TABLE
CREATE TABLE utility_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utility_type ENUM('electricity', 'water', 'internet', 'parking', 'cleaning', 'other') NOT NULL,
    unit VARCHAR(20),
    price_per_unit DECIMAL(12,2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    effective_date DATE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type_date (utility_type, effective_date)
);

-- 7. UTILITY READINGS TABLE
CREATE TABLE utility_readings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    utility_type ENUM('electricity', 'water') NOT NULL,
    reading_date DATE NOT NULL,
    previous_reading DECIMAL(12,2) NOT NULL,
    current_reading DECIMAL(12,2) NOT NULL,
    usage_amount DECIMAL(12,2) GENERATED ALWAYS AS (current_reading - previous_reading) STORED,
    unit_price DECIMAL(12,2) NOT NULL,
    total_amount DECIMAL(12,2) GENERATED ALWAYS AS ((current_reading - previous_reading) * unit_price) STORED,
    notes TEXT,
    recorded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    FOREIGN KEY (recorded_by) REFERENCES users(id),
    UNIQUE KEY unique_room_type_date (room_id, utility_type, reading_date),
    INDEX idx_reading_date (reading_date)
);

-- 8. INVOICES TABLE
CREATE TABLE invoices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    contract_id INT NOT NULL,
    room_id INT NOT NULL,
    tenant_id INT NOT NULL,
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    month INT NOT NULL,
    year INT NOT NULL,
    room_charge DECIMAL(12,2) NOT NULL,
    electricity_charge DECIMAL(12,2) DEFAULT 0,
    water_charge DECIMAL(12,2) DEFAULT 0,
    internet_charge DECIMAL(12,2) DEFAULT 0,
    parking_charge DECIMAL(12,2) DEFAULT 0,
    cleaning_charge DECIMAL(12,2) DEFAULT 0,
    other_charges DECIMAL(12,2) DEFAULT 0,
    other_charges_description TEXT,
    late_fee DECIMAL(12,2) DEFAULT 0,
    discount DECIMAL(12,2) DEFAULT 0,
    total_amount DECIMAL(12,2) GENERATED ALWAYS AS (
        room_charge + electricity_charge + water_charge + 
        internet_charge + parking_charge + cleaning_charge + 
        other_charges + late_fee - discount
    ) STORED,
    status ENUM('pending', 'paid', 'partial', 'overdue', 'cancelled') DEFAULT 'pending',
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (contract_id) REFERENCES rental_contracts(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    UNIQUE KEY unique_invoice_month (contract_id, month, year),
    INDEX idx_status (status),
    INDEX idx_date (invoice_date),
    INDEX idx_month_year (month, year)
);

-- 9. PAYMENTS TABLE
CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_id INT NOT NULL,
    payment_date DATETIME NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method ENUM('cash', 'bank_transfer', 'credit_card', 'e_wallet') DEFAULT 'cash',
    transaction_id VARCHAR(100),
    receipt_number VARCHAR(50),
    notes TEXT,
    recorded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id),
    FOREIGN KEY (recorded_by) REFERENCES users(id),
    INDEX idx_payment_date (payment_date),
    INDEX idx_invoice (invoice_id)
);

-- 10. MAINTENANCE REQUESTS TABLE
CREATE TABLE maintenance_requests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    tenant_id INT,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    status ENUM('pending', 'in_progress', 'completed', 'cancelled') DEFAULT 'pending',
    cost DECIMAL(12,2),
    completed_date DATE,
    assigned_to VARCHAR(100),
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id),
    FOREIGN KEY (tenant_id) REFERENCES tenants(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_status (status),
    INDEX idx_priority (priority)
);

-- =============================================
-- INSERT SAMPLE DATA
-- =============================================

-- Insert sample building (optional)
INSERT INTO buildings (name, address, description, total_floors) VALUES
('Tòa nhà A', '123 Nguyễn Văn Cừ, Quận 5, TP.HCM', 'Tòa nhà chính', 5);

-- Insert sample users (password is 'password123' hashed with bcrypt)
-- Note: You should register via API to get proper password hash
INSERT INTO users (username, password_hash, email, full_name, phone, role) VALUES
('demo_admin', '$2a$10$YourHashHere', 'demo@houserental.com', 'Demo Admin', '0901234567', 'admin');

-- Insert sample utility settings
INSERT INTO utility_settings (utility_type, unit, price_per_unit, effective_date, description) VALUES
('electricity', 'kWh', 3500, '2024-01-01', 'Giá điện sinh hoạt'),
('water', 'm3', 15000, '2024-01-01', 'Giá nước sinh hoạt'),
('internet', 'tháng', 100000, '2024-01-01', 'Internet cáp quang'),
('parking', 'tháng', 50000, '2024-01-01', 'Phí gửi xe máy'),
('cleaning', 'tháng', 30000, '2024-01-01', 'Phí vệ sinh khu vực chung');

-- Insert sample rooms
INSERT INTO rooms (building_id, room_number, floor, area, room_type, base_price, status, max_occupants, amenities, description) VALUES
(1, 'P101', 1, 25.5, 'single', 3500000, 'available', 2, '["Máy lạnh", "Wifi", "Tủ lạnh"]', 'Phòng view đẹp, thoáng mát'),
(1, 'P102', 1, 30.0, 'double', 4200000, 'available', 3, '["Máy lạnh", "Wifi", "Tủ lạnh", "Bếp"]', 'Phòng rộng, có bếp riêng'),
(1, 'P103', 1, 35.0, 'studio', 5000000, 'occupied', 2, '["Máy lạnh", "Wifi", "Tủ lạnh", "Bếp", "Máy giặt"]', 'Studio cao cấp, đầy đủ tiện nghi'),
(1, 'P201', 2, 25.5, 'single', 3500000, 'occupied', 2, '["Máy lạnh", "Wifi"]', 'Phòng tầng 2, yên tĩnh'),
(1, 'P202', 2, 30.0, 'double', 4200000, 'maintenance', 3, '["Máy lạnh", "Wifi", "Tủ lạnh"]', 'Phòng đang bảo trì'),
(1, 'P203', 2, 28.0, 'single', 3800000, 'available', 2, '["Máy lạnh", "Wifi", "Tủ lạnh", "Bàn làm việc"]', 'Phòng có bàn làm việc'),
(1, 'P301', 3, 32.0, 'double', 4500000, 'available', 3, '["Máy lạnh", "Wifi", "Tủ lạnh", "Ban công"]', 'Phòng có ban công'),
(1, 'P302', 3, 40.0, 'studio', 5500000, 'reserved', 2, '["Full nội thất"]', 'Studio full nội thất');

-- Insert sample tenants
INSERT INTO tenants (full_name, id_card, phone, email, date_of_birth, gender, permanent_address, emergency_contact, emergency_phone, occupation, workplace) VALUES
('Nguyễn Văn An', '001234567890', '0901234567', 'nguyenvanan@email.com', '1990-05-15', 'male', '456 Lê Lợi, Quận 1, TP.HCM', 'Nguyễn Thị B', '0909876543', 'Nhân viên IT', 'Công ty ABC'),
('Trần Thị Bình', '001234567891', '0901234568', 'tranthib@email.com', '1992-08-20', 'female', '789 Hai Bà Trưng, Quận 3, TP.HCM', 'Trần Văn C', '0908765432', 'Kế toán', 'Công ty XYZ'),
('Lê Văn Cường', '001234567892', '0901234569', 'levancuong@email.com', '1988-12-10', 'male', '321 Nguyễn Trãi, Quận 5, TP.HCM', 'Lê Thị D', '0907654321', 'Giáo viên', 'Trường THPT ABC');

-- Insert sample rental contracts
INSERT INTO rental_contracts (contract_number, room_id, tenant_id, start_date, end_date, monthly_rent, deposit_amount, payment_day, status, created_by) VALUES
('CTR-202401-0001', 3, 1, '2024-01-01', '2024-12-31', 5000000, 10000000, 5, 'active', 1),
('CTR-202401-0002', 4, 2, '2024-01-15', '2024-07-15', 3500000, 7000000, 10, 'active', 1),
('CTR-202401-0003', 8, 3, '2024-02-01', NULL, 5500000, 11000000, 1, 'pending', 1);

-- Update room status based on contracts
UPDATE rooms SET status = 'occupied', current_occupants = 1 WHERE id IN (3, 4);

-- Insert sample maintenance requests
INSERT INTO maintenance_requests (room_id, tenant_id, title, description, priority, status, created_by) VALUES
(3, 1, 'Máy lạnh không mát', 'Máy lạnh chạy nhưng không mát, cần kiểm tra gas', 'high', 'pending', 1),
(4, 2, 'Rò rỉ nước toilet', 'Toilet bị rò rỉ nước ở van xả', 'medium', 'in_progress', 1),
(5, NULL, 'Sơn tường', 'Cần sơn lại tường phòng', 'low', 'pending', 1);

-- Insert sample invoices for active contracts (January 2024)
INSERT INTO invoices (invoice_number, contract_id, room_id, tenant_id, invoice_date, due_date, month, year, room_charge, electricity_charge, water_charge, internet_charge, parking_charge, status, created_by) VALUES
('INV-202401-0001', 1, 3, 1, '2024-01-01', '2024-01-05', 1, 2024, 5000000, 350000, 150000, 100000, 50000, 'paid', 1),
('INV-202401-0002', 2, 4, 2, '2024-01-15', '2024-01-20', 1, 2024, 3500000, 280000, 120000, 100000, 50000, 'pending', 1);

-- Insert sample payment for paid invoice
INSERT INTO payments (invoice_id, payment_date, amount, payment_method, transaction_id, recorded_by) VALUES
(1, '2024-01-03 10:30:00', 5650000, 'bank_transfer', 'VCB202401030001', 1);

-- =============================================
-- CREATE VIEWS FOR REPORTING
-- =============================================

CREATE OR REPLACE VIEW room_overview AS
SELECT 
    r.id,
    r.room_number,
    r.floor,
    r.area,
    r.room_type,
    r.base_price,
    r.status,
    r.current_occupants,
    r.max_occupants,
    b.name as building_name,
    COUNT(DISTINCT rc.id) as active_contracts,
    GROUP_CONCAT(DISTINCT t.full_name) as current_tenants
FROM rooms r
LEFT JOIN buildings b ON r.building_id = b.id
LEFT JOIN rental_contracts rc ON r.id = rc.room_id AND rc.status = 'active'
LEFT JOIN tenants t ON rc.tenant_id = t.id
GROUP BY r.id;

CREATE OR REPLACE VIEW monthly_revenue AS
SELECT 
    year,
    month,
    COUNT(DISTINCT id) as total_invoices,
    SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid_amount,
    SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END) as pending_amount,
    SUM(CASE WHEN status = 'overdue' THEN total_amount ELSE 0 END) as overdue_amount,
    SUM(total_amount) as total_revenue
FROM invoices
GROUP BY year, month;

-- =============================================
-- DISPLAY SUMMARY
-- =============================================

SELECT 'Database setup completed!' as Status;
SELECT COUNT(*) as 'Total Rooms' FROM rooms;
SELECT COUNT(*) as 'Total Tenants' FROM tenants;
SELECT COUNT(*) as 'Active Contracts' FROM rental_contracts WHERE status = 'active';
SELECT COUNT(*) as 'Pending Invoices' FROM invoices WHERE status = 'pending';