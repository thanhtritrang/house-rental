// src/components/layout/MainLayout.tsx - Updated with Auth Integration
import React, { useState } from 'react';
import {
  Layout,
  Menu,
  Avatar,
  Dropdown,
  Badge,
  Space,
  Typography,
  Button,
  theme,
  Modal,
} from 'antd';
import {
  DashboardOutlined,
  HomeOutlined,
  UserOutlined,
  FileTextOutlined,
  DollarOutlined,
  SettingOutlined,
  BellOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  TeamOutlined,
  CalculatorOutlined,
  BarChartOutlined,
  ToolOutlined,
  ThunderboltOutlined,
  CalendarOutlined,
  WalletOutlined,
  ProfileOutlined,
  KeyOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import type { MenuProps } from 'antd';
import { useAuth } from '@/contexts/AuthContext';

const { Header, Sider, Content, Footer } = Layout;
const { Text } = Typography;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Handle logout
  const handleLogout = () => {
    Modal.confirm({
      title: 'Xác nhận đăng xuất',
      content: 'Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?',
      okText: 'Đăng xuất',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: async () => {
        await logout();
      },
    });
  };

  // Menu items cho sidebar
  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Dashboard',
      onClick: () => navigate('/dashboard'),
    },
    {
      key: 'rooms-group',
      icon: <HomeOutlined />,
      label: 'Quản lý phòng',
      children: [
        {
          key: '/rooms',
          label: 'Danh sách phòng',
          onClick: () => navigate('/rooms'),
        },
        {
          key: '/rooms/available',
          label: 'Phòng trống',
          onClick: () => navigate('/rooms/available'),
        },
        {
          key: '/rooms/maintenance',
          label: 'Phòng bảo trì',
          onClick: () => navigate('/rooms/maintenance'),
        },
      ],
    },
    {
      key: 'tenants-group',
      icon: <TeamOutlined />,
      label: 'Quản lý người thuê',
      children: [
        {
          key: '/tenants',
          label: 'Danh sách người thuê',
          onClick: () => navigate('/tenants'),
        },
        {
          key: '/contracts',
          label: 'Hợp đồng thuê',
          onClick: () => navigate('/contracts'),
        },
        {
          key: '/checkin-checkout',
          label: 'Check-in/Check-out',
          onClick: () => navigate('/checkin-checkout'),
        },
      ],
    },
    {
      key: 'billing-group',
      icon: <DollarOutlined />,
      label: 'Quản lý thu chi',
      children: [
        {
          key: '/invoices',
          icon: <FileTextOutlined />,
          label: 'Hóa đơn',
          onClick: () => navigate('/invoices'),
        },
        {
          key: '/payments',
          icon: <WalletOutlined />,
          label: 'Thanh toán',
          onClick: () => navigate('/payments'),
        },
        {
          key: '/utilities',
          icon: <ThunderboltOutlined />,
          label: 'Điện nước',
          onClick: () => navigate('/utilities'),
        },
        {
          key: '/expenses',
          icon: <CalculatorOutlined />,
          label: 'Chi phí vận hành',
          onClick: () => navigate('/expenses'),
        },
      ],
    },
    {
      key: 'maintenance-group',
      icon: <ToolOutlined />,
      label: 'Bảo trì & Sửa chữa',
      children: [
        {
          key: '/maintenance/requests',
          label: 'Yêu cầu sửa chữa',
          onClick: () => navigate('/maintenance/requests'),
        },
        {
          key: '/maintenance/schedule',
          label: 'Lịch bảo trì',
          onClick: () => navigate('/maintenance/schedule'),
        },
      ],
    },
    {
      key: 'reports-group',
      icon: <BarChartOutlined />,
      label: 'Báo cáo & Thống kê',
      children: [
        {
          key: '/reports/revenue',
          label: 'Doanh thu',
          onClick: () => navigate('/reports/revenue'),
        },
        {
          key: '/reports/occupancy',
          label: 'Tỷ lệ lấp đầy',
          onClick: () => navigate('/reports/occupancy'),
        },
        {
          key: '/reports/expenses',
          label: 'Chi phí',
          onClick: () => navigate('/reports/expenses'),
        },
      ],
    },
  ];

  // Add admin menu if user is admin
  if (user?.role === 'admin') {
    menuItems.push({
      key: 'settings-group',
      icon: <SettingOutlined />,
      label: 'Cài đặt',
      children: [
        {
          key: '/settings/users',
          icon: <UserOutlined />,
          label: 'Quản lý tài khoản',
          onClick: () => navigate('/settings/users'),
        },
        {
          key: '/settings/utilities',
          label: 'Đơn giá điện nước',
          onClick: () => navigate('/settings/utilities'),
        },
        {
          key: '/settings/system',
          label: 'Cài đặt hệ thống',
          onClick: () => navigate('/settings/system'),
        },
      ],
    });
  }

  // User menu dropdown
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'user-info',
      label: (
        <div style={{ padding: '8px 0' }}>
          <Text strong>{user?.full_name || user?.username}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {user?.email}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>
            Role: {user?.role}
          </Text>
        </div>
      ),
      disabled: true,
    },
    {
      type: 'divider',
    },
    {
      key: 'profile',
      icon: <ProfileOutlined />,
      label: 'Thông tin cá nhân',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'change-password',
      icon: <KeyOutlined />,
      label: 'Đổi mật khẩu',
      onClick: () => navigate('/change-password'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      danger: true,
      onClick: handleLogout,
    },
  ];

  // Notification items (mock data - replace with real notifications)
  const notificationItems: MenuProps['items'] = [
    {
      key: 'header',
      label: (
        <div style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
          <Text strong>Thông báo</Text>
        </div>
      ),
      disabled: true,
    },
    {
      key: '1',
      label: (
        <div style={{ width: 300, padding: '8px 0' }}>
          <div style={{ fontWeight: 500 }}>Hóa đơn tháng này đã được tạo</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            5 phút trước
          </Text>
        </div>
      ),
    },
    {
      key: '2',
      label: (
        <div style={{ width: 300, padding: '8px 0' }}>
          <div style={{ fontWeight: 500 }}>Phòng P101 đã thanh toán</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            1 giờ trước
          </Text>
        </div>
      ),
    },
    {
      key: '3',
      label: (
        <div style={{ width: 300, padding: '8px 0' }}>
          <div style={{ fontWeight: 500 }}>Yêu cầu sửa chữa từ phòng P205</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            2 giờ trước
          </Text>
        </div>
      ),
    },
    {
      type: 'divider',
    },
    {
      key: 'all',
      label: (
        <div style={{ textAlign: 'center', padding: '8px 0' }}>
          <a onClick={() => navigate('/notifications')}>Xem tất cả thông báo</a>
        </div>
      ),
    },
  ];

  // Get selected keys for menu
  const getSelectedKeys = () => {
    const path = location.pathname;
    // Check for exact match first
    if (menuItems.find(item => item?.key === path)) {
      return [path];
    }
    // Check in children
    for (const item of menuItems) {
      if ('children' in item && item.children) {
        const child = item.children.find((child: any) => child.key === path);
        if (child) {
          return [path];
        }
      }
    }
    return ['/dashboard'];
  };

  // Get open keys for menu
  const getOpenKeys = () => {
    const path = location.pathname;
    for (const item of menuItems) {
      if ('children' in item && item.children) {
        const hasChild = item.children.find((child: any) => child.key === path);
        if (hasChild) {
          return [item.key as string];
        }
      }
    }
    return [];
  };

  // Get user avatar
  const getUserAvatar = () => {
    if (user?.avatar) {
      return <Avatar src={user.avatar} />;
    }
    const firstLetter = (user?.full_name || user?.username || 'U')[0].toUpperCase();
    return (
      <Avatar style={{ backgroundColor: '#1890ff' }}>
        {firstLetter}
      </Avatar>
    );
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={250}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        {/* Logo */}
        <div
          style={{
            height: 64,
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <HomeOutlined style={{ fontSize: 24, color: '#fff', marginRight: collapsed ? 0 : 12 }} />
          {!collapsed && (
            <Text strong style={{ color: '#fff', fontSize: 18 }}>
              House Rental
            </Text>
          )}
        </div>

        {/* Menu */}
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          defaultOpenKeys={getOpenKeys()}
          items={menuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>

      {/* Main Layout */}
      <Layout style={{ marginLeft: collapsed ? 80 : 250, transition: 'all 0.2s' }}>
        {/* Header */}
        <Header
          style={{
            padding: '0 24px',
            background: colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,21,41,.08)',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          {/* Left side - Collapse button */}
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16 }}
          />

          {/* Right side - User actions */}
          <Space size={24}>
            {/* Quick actions for admin */}
            {user?.role === 'admin' && (
              <Button 
                type="primary" 
                icon={<CalendarOutlined />}
                onClick={() => navigate('/invoices')}
              >
                Tạo hóa đơn tháng
              </Button>
            )}

            {/* Notifications */}
            <Dropdown menu={{ items: notificationItems }} placement="bottomRight">
              <Badge count={3} size="small">
                <Button type="text" shape="circle" icon={<BellOutlined />} />
              </Badge>
            </Dropdown>

            {/* User menu */}
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                {getUserAvatar()}
                <Text>{user?.full_name || user?.username || 'User'}</Text>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        {/* Content */}
        <Content
          style={{
            margin: 24,
            padding: 24,
            minHeight: 280,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
          }}
        >
          <Outlet />
        </Content>

        {/* Footer */}
        <Footer style={{ textAlign: 'center' }}>
          House Rental Management ©{new Date().getFullYear()} - Developed with ❤️
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;