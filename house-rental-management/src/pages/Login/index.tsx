// src/pages/Login/index.tsx - Updated Login Page with Real API
import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Checkbox, Spin } from 'antd';
import { UserOutlined, LockOutlined, HomeOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const { Title, Text } = Typography;

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const from = location.state?.from?.pathname || '/dashboard';

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      await login({
        username: values.username,
        password: values.password,
        remember: values.remember,
      });
      // Navigation is handled in AuthContext
    } catch (error: any) {
      // Error message is handled by API interceptor
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      style={{
        width: 400,
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <HomeOutlined style={{ fontSize: 48, color: '#1890ff' }} />
        <Title level={2} style={{ marginTop: 16, marginBottom: 8 }}>
          House Rental System
        </Title>
        <Text type="secondary">Đăng nhập vào hệ thống quản lý</Text>
      </div>

      <Form
        form={form}
        name="login"
        onFinish={onFinish}
        layout="vertical"
        requiredMark={false}
        initialValues={{ remember: true }}
      >
        <Form.Item
          name="username"
          rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Tên đăng nhập hoặc Email"
            size="large"
            autoComplete="username"
          />
        </Form.Item>

        <Form.Item
          name="password"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Mật khẩu"
            size="large"
            autoComplete="current-password"
          />
        </Form.Item>

        <Form.Item>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>Ghi nhớ đăng nhập</Checkbox>
            </Form.Item>
            <a href="/forgot-password">Quên mật khẩu?</a>
          </div>
        </Form.Item>

        <Form.Item>
          <Button 
            type="primary" 
            htmlType="submit" 
            size="large" 
            block
            loading={loading}
            disabled={loading}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
        </Form.Item>
      </Form>

      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Text type="secondary">
          Chưa có tài khoản? <a href="/register">Đăng ký ngay</a>
        </Text>
      </div>
    </Card>
  );
};

export default Login;