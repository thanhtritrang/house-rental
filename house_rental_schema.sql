-- =============================================
-- HOUSE RENTAL MANAGEMENT SYSTEM DATABASE SCHEMA
-- =============================================

-- 1. BẢNG USERS (Quản lý tài khoản)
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

-- 2. BẢNG BUILDINGS (Tòa nhà - nếu có nhiều tòa)
CREATE TABLE buildings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    description TEXT,
    total_floors INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. BẢNG ROOMS (Quản lý phòng)
CREATE TABLE rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    building_id INT,
    room_number VARCHAR(20) NOT NULL,
    floor INT,
    area DECIMAL(10,2), -- Diện tích (m2)
    room_type ENUM('single', 'double', 'triple', 'studio') DEFAULT 'single',
    base_price DECIMAL(12,2) NOT NULL, -- Giá thuê cơ bản
    status ENUM('available', 'occupied', 'maintenance', 'reserved') DEFAULT 'available',
    max_occupants INT DEFAULT 2,
    current_occupants INT DEFAULT 0,
    amenities JSON, -- Tiện nghi: {wifi: true, ac: true, ...}
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_room_number (room_number)
);

-- 4. BẢNG TENANTS (Người thuê/ở)
CREATE TABLE tenants (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT UNIQUE, -- Liên kết với tài khoản (nếu có)
    full_name VARCHAR(100) NOT NULL,
    id_card VARCHAR(20) UNIQUE NOT NULL, -- CMND/CCCD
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

-- 5. BẢNG RENTAL_CONTRACTS (Hợp đồng thuê)
CREATE TABLE rental_contracts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    contract_number VARCHAR(50) UNIQUE NOT NULL,
    room_id INT NOT NULL,
    tenant_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    monthly_rent DECIMAL(12,2) NOT NULL,
    deposit_amount DECIMAL(12,2) NOT NULL, -- Tiền đặt cọc
    payment_day INT DEFAULT 1, -- Ngày thanh toán hàng tháng (1-31)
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

-- 6. BẢNG UTILITY_SETTINGS (Cài đặt giá điện nước)
CREATE TABLE utility_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utility_type ENUM('electricity', 'water', 'internet', 'parking', 'cleaning', 'other') NOT NULL,
    unit VARCHAR(20), -- kWh, m3, tháng, etc.
    price_per_unit DECIMAL(12,2) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    effective_date DATE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_type_date (utility_type, effective_date)
);

-- 7. BẢNG UTILITY_READINGS (Ghi chỉ số điện nước)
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

-- 8. BẢNG INVOICES (Hóa đơn hàng tháng)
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
    room_charge DECIMAL(12,2) NOT NULL, -- Tiền phòng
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

-- 9. BẢNG PAYMENTS (Thanh toán)
CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    invoice_id INT NOT NULL,
    payment_date DATETIME NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method ENUM('cash', 'bank_transfer', 'credit_card', 'e_wallet') DEFAULT 'cash',
    transaction_id VARCHAR(100), -- Mã giao dịch (nếu chuyển khoản)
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

-- 10. BẢNG MAINTENANCE_REQUESTS (Yêu cầu bảo trì/sửa chữa)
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

-- 11. BẢNG NOTIFICATIONS (Thông báo)
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    tenant_id INT,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('invoice', 'payment', 'maintenance', 'contract', 'general') DEFAULT 'general',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE,
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_tenant_read (tenant_id, is_read)
);

-- 12. BẢNG EXPENSE_CATEGORIES (Danh mục chi phí)
CREATE TABLE expense_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 13. BẢNG EXPENSES (Chi phí vận hành)
CREATE TABLE expenses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    building_id INT,
    expense_date DATE NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    description TEXT,
    receipt_number VARCHAR(50),
    recorded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES expense_categories(id),
    FOREIGN KEY (building_id) REFERENCES buildings(id),
    FOREIGN KEY (recorded_by) REFERENCES users(id),
    INDEX idx_date (expense_date),
    INDEX idx_category (category_id)
);

-- 14. BẢNG AUDIT_LOGS (Lịch sử thao tác)
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(50) NOT NULL,
    table_name VARCHAR(50),
    record_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_created (created_at)
);

-- =============================================
-- VIEWS FOR REPORTING
-- =============================================

-- View: Tổng quan phòng
CREATE VIEW room_overview AS
SELECT 
    r.id,
    r.room_number,
    r.status,
    r.base_price,
    r.current_occupants,
    r.max_occupants,
    b.name as building_name,
    COUNT(DISTINCT rc.id) as active_contracts,
    COUNT(DISTINCT t.id) as total_tenants
FROM rooms r
LEFT JOIN buildings b ON r.building_id = b.id
LEFT JOIN rental_contracts rc ON r.id = rc.room_id AND rc.status = 'active'
LEFT JOIN tenants t ON rc.tenant_id = t.id
GROUP BY r.id;

-- View: Doanh thu theo tháng
CREATE VIEW monthly_revenue AS
SELECT 
    year,
    month,
    COUNT(DISTINCT invoice_id) as total_invoices,
    SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END) as paid_amount,
    SUM(CASE WHEN status = 'pending' THEN total_amount ELSE 0 END) as pending_amount,
    SUM(total_amount) as total_revenue
FROM invoices
GROUP BY year, month;

-- =============================================
-- SAMPLE DATA FOR TESTING
-- =============================================

-- Insert sample admin user
INSERT INTO users (username, password_hash, email, full_name, role) 
VALUES ('admin', '$2a$10$YourHashedPasswordHere', 'admin@houserental.com', 'System Admin', 'admin');

-- Insert sample utility settings
INSERT INTO utility_settings (utility_type, unit, price_per_unit, effective_date) VALUES
('electricity', 'kWh', 3500, '2024-01-01'),
('water', 'm3', 15000, '2024-01-01'),
('internet', 'month', 100000, '2024-01-01'),
('parking', 'month', 50000, '2024-01-01'),
('cleaning', 'month', 30000, '2024-01-01');