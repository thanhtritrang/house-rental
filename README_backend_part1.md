# Backend API Setup - House Rental Management

## 📁 Cấu trúc thư mục Backend

```
house-rental-backend/
├── src/
│   ├── config/
│   │   ├── database.js     # MySQL connection config
│   │   ├── config.js       # App configuration
│   │   └── cors.js         # CORS configuration
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── roomController.js
│   │   ├── tenantController.js
│   │   ├── invoiceController.js
│   │   ├── paymentController.js
│   │   ├── utilityController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── auth.js         # JWT authentication
│   │   ├── validation.js   # Request validation
│   │   ├── errorHandler.js # Error handling
│   │   └── upload.js       # File upload (multer)
│   ├── models/
│   │   ├── User.js
│   │   ├── Room.js
│   │   ├── Tenant.js
│   │   ├── Contract.js
│   │   ├── Invoice.js
│   │   ├── Payment.js
│   │   └── Utility.js
│   ├── routes/
│   │   ├── index.js
│   │   ├── authRoutes.js
│   │   ├── roomRoutes.js
│   │   ├── tenantRoutes.js
│   │   ├── invoiceRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── utilityRoutes.js
│   │   └── dashboardRoutes.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── emailService.js
│   │   ├── invoiceService.js
│   │   └── reportService.js
│   ├── utils/
│   │   ├── constants.js
│   │   ├── helpers.js
│   │   ├── validators.js
│   │   └── logger.js
│   └── app.js              # Express app setup
├── uploads/                # File uploads directory
├── logs/                   # Log files
├── .env                    # Environment variables
├── .env.example
├── .gitignore
├── server.js              # Server entry point
├── package.json
└── README.md
```

## 🚀 Bước 1: Khởi tạo Project Backend

```bash
# Tạo thư mục backend (cùng cấp với frontend)
mkdir house-rental-backend
cd house-rental-backend

# Khởi tạo npm project
npm init -y

# Tạo cấu trúc thư mục
mkdir -p src/{config,controllers,middleware,models,routes,services,utils}
mkdir uploads logs

# Tạo file .gitignore
touch .gitignore .env .env.example
```

## 📦 Bước 2: Cài đặt Dependencies

```bash
# Core dependencies
npm install express mysql2 dotenv cors helmet morgan compression

# Authentication & Security
npm install bcryptjs jsonwebtoken express-rate-limit express-validator

# Utilities
npm install dayjs uuid multer nodemailer

# Development dependencies
npm install -D nodemon
```

## 📝 Bước 3: Setup package.json scripts

```json
{
  "name": "house-rental-backend",
  "version": "1.0.0",
  "description": "Backend API for House Rental Management System",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": ["house-rental", "api", "nodejs", "express", "mysql"],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "express": "^4.18.2",
    "mysql2": "^3.6.5",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "morgan": "^1.10.0",
    "compression": "^1.7.4",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "express-rate-limit": "^7.1.5",
    "express-validator": "^7.0.1",
    "dayjs": "^1.11.10",
    "uuid": "^9.0.1",
    "multer": "^1.4.5-lts.1",
    "nodemailer": "^6.9.7"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

## 🔧 Bước 4: Environment Variables

### .env.example
```env
# Server Configuration
NODE_ENV=development
PORT=3001
HOST=localhost

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=house_rental_db
DB_CONNECTION_LIMIT=10

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-token-secret
JWT_REFRESH_EXPIRE=30d

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@houserental.com

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Logging
LOG_LEVEL=debug
LOG_FILE=./logs/app.log
```

### .env (copy từ .env.example và điền thông tin thực)
```env
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=house_rental_db
JWT_SECRET=your-secret-key-here
FRONTEND_URL=http://localhost:3000
```

## 🗃️ Bước 5: Tạo Database

```sql
-- Tạo database
CREATE DATABASE IF NOT EXISTS house_rental_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE house_rental_db;

-- Sau đó chạy schema từ artifact trước đó (đã thiết kế)
```

## 🔐 Bước 6: .gitignore

```gitignore
# Dependencies
node_modules/
package-lock.json

# Environment variables
.env
.env.local

# Logs
logs/
*.log
npm-debug.log*

# Uploads
uploads/*
!uploads/.gitkeep

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
*.swp
*.swo

# Testing
coverage/
.nyc_output/

# Build
dist/
build/
```

## ✅ Checklist Setup

- [ ] Tạo thư mục project backend
- [ ] Cài đặt tất cả dependencies
- [ ] Setup structure folders
- [ ] Tạo file .env với database credentials
- [ ] Tạo database trong MySQL
- [ ] Import schema database
- [ ] Setup .gitignore

## 🎯 Bước tiếp theo

Sau khi setup xong structure, chúng ta sẽ:
1. Tạo server.js và app.js
2. Setup database connection
3. Tạo authentication system
4. Implement các API endpoints
5. Test với Postman/Thunder Client