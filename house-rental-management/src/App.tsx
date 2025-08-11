// src/App.tsx - Updated with AuthProvider and PrivateRoute
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntApp, theme as antTheme } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Contexts
import { AuthProvider } from './contexts/AuthContext';

// Components
import PrivateRoute from './components/common/PrivateRoute';

// Layouts
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RoomList from './pages/Rooms/RoomList';
import TenantList from './pages/Tenants/TenantList';
import InvoiceList from './pages/Invoices/InvoiceList';
import PaymentList from './pages/Payments/PaymentList';
import UtilityReadings from './pages/Utilities/UtilityReadings';
import NotFound from './pages/NotFound';
import ContractList from './pages/Contracts/ContractList';

// Set dayjs locale
dayjs.locale('vi');

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Ant Design theme configuration
const theme = {
  algorithm: antTheme.defaultAlgorithm,
  token: {
    colorPrimary: '#1890ff',
    borderRadius: 6,
    fontSize: 14,
  },
  components: {
    Layout: {
      siderBg: '#001529',
      headerBg: '#ffffff',
      bodyBg: '#f0f2f5',
    },
    Menu: {
      darkItemBg: '#001529',
      darkSubMenuItemBg: '#000c17',
      darkItemSelectedBg: '#1890ff',
    },
  },
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider 
        locale={viVN} 
        theme={theme}
        componentSize="middle"
      >
        <AntApp>
          <BrowserRouter>
            <AuthProvider>
              <Routes>
                {/* Auth Routes */}
                <Route element={<AuthLayout />}>
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Login />} />
                  <Route path="/forgot-password" element={<Login />} />
                </Route>

                {/* Protected Routes with Main Layout */}
                <Route
                  element={
                    <PrivateRoute>
                      <MainLayout />
                    </PrivateRoute>
                  }
                >
                  {/* Dashboard */}
                  <Route path="/dashboard" element={<Dashboard />} />

                  {/* Room Management */}
                  <Route path="/rooms" element={<RoomList />} />
                  <Route path="/rooms/available" element={<RoomList filterStatus="available" />} />
                  <Route path="/rooms/maintenance" element={<RoomList filterStatus="maintenance" />} />

                  {/* Tenant Management */}
                  <Route path="/tenants" element={<TenantList />} />
                  <Route path="/contracts" element={<ContractList />} />
                  <Route path="/checkin-checkout" element={<TenantList />} />

                  {/* Billing Management */}
                  <Route path="/invoices" element={<InvoiceList />} />
                  <Route path="/payments" element={<PaymentList />} />
                  <Route path="/utilities" element={<UtilityReadings />} />
                  <Route path="/expenses" element={<PaymentList />} />

                  {/* Maintenance */}
                  <Route path="/maintenance/requests" element={<TenantList />} />
                  <Route path="/maintenance/schedule" element={<TenantList />} />

                  {/* Reports */}
                  <Route path="/reports/revenue" element={<Dashboard />} />
                  <Route path="/reports/occupancy" element={<Dashboard />} />
                  <Route path="/reports/expenses" element={<Dashboard />} />

                  {/* Settings */}
                  <Route path="/settings/users" element={<Dashboard />} />
                  <Route path="/settings/utilities" element={<Dashboard />} />
                  <Route path="/settings/system" element={<Dashboard />} />
                  <Route path="/profile" element={<Dashboard />} />
                </Route>

                {/* Default Routes */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthProvider>
          </BrowserRouter>
        </AntApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
