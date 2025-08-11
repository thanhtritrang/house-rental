# Setup Project React - House Rental Management System

## Bước 1: Cài đặt các tools cần thiết

### 1.1. Kiểm tra Node.js và npm
```bash
# Kiểm tra version Node.js (cần >= 18.0.0)
node --version

# Kiểm tra npm
npm --version

# Nếu chưa có, download từ: https://nodejs.org/
```

## Bước 2: Khởi tạo project với Vite

### 2.1. Tạo project mới
```bash
# Tạo project với Vite (nhanh hơn Create React App)
npm create vite@latest house-rental-management -- --template react-ts

# Di chuyển vào thư mục project
cd house-rental-management

# Cài đặt dependencies cơ bản - "Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass"
npm install
```

## Bước 3: Cài đặt các thư viện cần thiết

### 3.1. Cài đặt core dependencies
```bash
# React Router cho điều hướng
npm install react-router-dom

# Axios cho API calls
npm install axios

# React Query cho state management và caching
npm install @tanstack/react-query

# React Hook Form cho xử lý form
npm install react-hook-form

# Zod cho validation
npm install zod
npm install @hookform/resolvers
```

### 3.2. Cài đặt UI libraries
```bash
# Ant Design - UI component library phổ biến cho admin dashboard
npm install antd @ant-design/icons

# Dayjs cho xử lý ngày tháng
npm install dayjs

# Tailwind CSS cho styling (optional, có thể dùng Ant Design styles)
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 3.3. Cài đặt development tools
```bash
# TypeScript types
npm install -D @types/react @types/react-dom @types/node

# ESLint và Prettier cho code formatting
npm install -D eslint prettier eslint-config-prettier eslint-plugin-prettier

# Environment variables type safety
npm install -D dotenv
```

## Bước 4: Cấu hình Tailwind CSS (nếu dùng)

### 4.1. Update `tailwind.config.js`
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
  // Quan trọng: Để Tailwind không conflict với Ant Design
  corePlugins: {
    preflight: false,
  }
}
```

### 4.2. Update `src/index.css`
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Bước 5: Tạo cấu trúc thư mục

### 5.1. Tạo cấu trúc thư mục chuẩn
```bash
# Từ root của project, chạy các lệnh sau:
mkdir -p src/components/common
mkdir -p src/components/layout
mkdir -p src/components/features
mkdir -p src/pages
mkdir -p src/services
mkdir -p src/hooks
mkdir -p src/utils
mkdir -p src/types
mkdir -p src/contexts
mkdir -p src/assets
mkdir -p src/styles
mkdir -p src/config
```

### 5.2. Cấu trúc thư mục chi tiết
```
house-rental-management/
├── public/
├── src/
│   ├── assets/          # Images, fonts, static files
│   ├── components/      # React components
│   │   ├── common/      # Shared components (Button, Input, Modal...)
│   │   ├── layout/      # Layout components (Header, Sidebar, Footer...)
│   │   └── features/    # Feature-specific components
│   │       ├── rooms/
│   │       ├── tenants/
│   │       ├── invoices/
│   │       └── ...
│   ├── config/          # App configuration
│   │   ├── api.ts       # API configuration
│   │   └── constants.ts # App constants
│   ├── contexts/        # React contexts
│   │   └── AuthContext.tsx
│   ├── hooks/           # Custom hooks
│   │   ├── useAuth.ts
│   │   └── useApi.ts
│   ├── pages/           # Page components
│   │   ├── Login/
│   │   ├── Dashboard/
│   │   ├── Rooms/
│   │   ├── Tenants/
│   │   ├── Invoices/
│   │   └── ...
│   ├── services/        # API services
│   │   ├── api.ts       # Base API setup
│   │   ├── authService.ts
│   │   ├── roomService.ts
│   │   └── ...
│   ├── styles/          # Global styles
│   ├── types/           # TypeScript type definitions
│   │   ├── index.ts
│   │   ├── user.types.ts
│   │   ├── room.types.ts
│   │   └── ...
│   ├── utils/           # Utility functions
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   └── helpers.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env
├── .env.example
├── .eslintrc.json
├── .gitignore
├── .prettierrc
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Bước 6: Tạo file cấu hình

### 6.1. Tạo file `.env.example`
```env
VITE_API_URL=http://localhost:3001/api
VITE_APP_NAME=House Rental Management
VITE_APP_VERSION=1.0.0
```

### 6.2. Tạo file `.env` (copy từ .env.example)
```bash
cp .env.example .env
```

### 6.3. Tạo file `.prettierrc`
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

### 6.4. Update `tsconfig.json` để support path aliases
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": "./src",
    "paths": {
      "@/*": ["./*"],
      "@components/*": ["components/*"],
      "@pages/*": ["pages/*"],
      "@services/*": ["services/*"],
      "@hooks/*": ["hooks/*"],
      "@utils/*": ["utils/*"],
      "@types/*": ["types/*"],
      "@config/*": ["config/*"],
      "@contexts/*": ["contexts/*"],
      "@assets/*": ["assets/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### 6.5. Update `vite.config.ts` để support path aliases
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@services': path.resolve(__dirname, './src/services'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@types': path.resolve(__dirname, './src/types'),
      '@config': path.resolve(__dirname, './src/config'),
      '@contexts': path.resolve(__dirname, './src/contexts'),
      '@assets': path.resolve(__dirname, './src/assets'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
```

## Bước 7: Test chạy project

### 7.1. Chạy development server
```bash
npm run dev
```

### 7.2. Mở browser
- Truy cập: http://localhost:3000
- Sẽ thấy trang Vite + React mặc định

## Bước 8: Scripts trong package.json

### 8.1. Update `package.json` scripts
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview",
    "format": "prettier --write \"src/**/*.{js,jsx,ts,tsx,json,css,md}\""
  }
}
```

## Tổng kết

✅ **Đã hoàn thành:**
- Setup project React với TypeScript
- Cài đặt các thư viện cần thiết
- Cấu hình Tailwind CSS + Ant Design
- Tạo cấu trúc thư mục chuẩn
- Setup path aliases
- Cấu hình environment variables

📝 **Lưu ý:**
- Project sử dụng Vite thay vì Create React App để build nhanh hơn
- Ant Design để có sẵn components cho admin dashboard
- React Query để quản lý state và cache API calls hiệu quả
- TypeScript để type safety

🚀 **Bước tiếp theo:**
Sau khi setup xong, bạn có thể yêu cầu tôi:
1. Tạo layout cơ bản (Header, Sidebar, Main content)
2. Setup routing
3. Tạo authentication flow
4. Tạo các service files để connect với API
5. Tạo các pages cụ thể (Dashboard, Rooms, Tenants...)