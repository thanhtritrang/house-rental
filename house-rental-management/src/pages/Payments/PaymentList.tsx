// src/pages/Payments/PaymentList.tsx
import React from 'react';
import { Card, Table, Typography } from 'antd';
import { DollarOutlined } from '@ant-design/icons';

const { Title } = Typography;

const PaymentList: React.FC = () => {
  return (
    <div>
      <Title level={2}>
        <DollarOutlined /> Quản lý thanh toán
      </Title>
      <Card>
        <p>Trang quản lý thanh toán đang được phát triển...</p>
      </Card>
    </div>
  );
};

export default PaymentList;