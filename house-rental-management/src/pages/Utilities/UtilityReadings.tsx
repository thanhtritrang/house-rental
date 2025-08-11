// src/pages/Utilities/UtilityReadings.tsx
import React from 'react';
import { Card, Typography } from 'antd';
import { ThunderboltOutlined } from '@ant-design/icons';

const { Title } = Typography;

const UtilityReadings: React.FC = () => {
  return (
    <div>
      <Title level={2}>
        <ThunderboltOutlined /> Quản lý điện nước
      </Title>
      <Card>
        <p>Trang quản lý điện nước đang được phát triển...</p>
      </Card>
    </div>
  );
};

export default UtilityReadings;