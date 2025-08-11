// src/pages/Dashboard/index.tsx - Updated Dashboard with Real API Data
import React, { useEffect, useState } from 'react';
import {
  Row,
  Col,
  Card,
  Statistic,
  Progress,
  Typography,
  Space,
  Table,
  Tag,
  List,
  Avatar,
  Button,
  DatePicker,
  Spin,
  message,
} from 'antd';
import {
  HomeOutlined,
  UserOutlined,
  DollarOutlined,
  RiseOutlined,
  FallOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
  CalendarOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { dashboardService } from '@/services/dashboardService';
import { invoiceService } from '@/services/invoiceService';
import { DashboardStatistics } from '@/types';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [statistics, setStatistics] = useState<DashboardStatistics | null>(null);
  const [recentActivities, setRecentActivities] = useState<any>(null);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('month'),
    dayjs(),
  ]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [stats, activities] = await Promise.all([
        dashboardService.getStatistics(),
        dashboardService.getRecentActivities(10),
      ]);
      
      setStatistics(stats);
      setRecentActivities(activities);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      message.error('Không thể tải dữ liệu dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvoices = async () => {
    const month = dayjs().month() + 1;
    const year = dayjs().year();
    
    try {
      const result = await invoiceService.generateMonthlyInvoices({ month, year });
      message.success(`Đã tạo ${result.data.created} hóa đơn mới`);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Failed to generate invoices:', error);
    }
  };

  // Table columns for recent payments
  const paymentColumns: ColumnsType<any> = [
    {
      title: 'Phòng',
      dataIndex: 'room_number',
      key: 'room_number',
      render: (text) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'Người thuê',
      dataIndex: 'tenant_name',
      key: 'tenant_name',
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount) => (
        <Text strong>
          {new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
          }).format(amount)}
        </Text>
      ),
    },
    {
      title: 'Ngày',
      dataIndex: 'payment_date',
      key: 'payment_date',
      render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Phương thức',
      dataIndex: 'payment_method',
      key: 'payment_method',
      render: (method) => {
        const config: any = {
          cash: { color: 'green', text: 'Tiền mặt' },
          bank_transfer: { color: 'blue', text: 'Chuyển khoản' },
          credit_card: { color: 'purple', text: 'Thẻ tín dụng' },
          e_wallet: { color: 'orange', text: 'Ví điện tử' },
        };
        return <Tag color={config[method]?.color}>{config[method]?.text || method}</Tag>;
      },
    },
  ];

  // Priority tag renderer
  const renderPriorityTag = (priority: string) => {
    const config: any = {
      low: { color: 'default', text: 'Thấp' },
      medium: { color: 'blue', text: 'Trung bình' },
      high: { color: 'orange', text: 'Cao' },
      urgent: { color: 'red', text: 'Khẩn cấp' },
    };
    return (
      <Tag color={config[priority]?.color}>
        {config[priority]?.text}
      </Tag>
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" tip="Đang tải dữ liệu..." />
      </div>
    );
  }

  const roomStatusData = statistics ? [
    { status: 'Đang cho thuê', count: statistics.occupiedRooms, percentage: statistics.occupancyRate, color: '#52c41a' },
    { status: 'Trống', count: statistics.availableRooms, percentage: (statistics.availableRooms / statistics.totalRooms * 100), color: '#1890ff' },
    { status: 'Bảo trì', count: statistics.maintenanceRooms, percentage: (statistics.maintenanceRooms / statistics.totalRooms * 100), color: '#faad14' },
  ] : [];

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: 24 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2} style={{ margin: 0 }}>
              Dashboard
            </Title>
            <Text type="secondary">
              Tổng quan hệ thống - Cập nhật lúc {dayjs().format('HH:mm DD/MM/YYYY')}
            </Text>
          </Col>
          <Col>
            <Space>
              <Button icon={<ReloadOutlined />} onClick={fetchDashboardData}>
                Làm mới
              </Button>
              <Button type="primary" icon={<CalendarOutlined />} onClick={handleGenerateInvoices}>
                Tạo hóa đơn tháng
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card hoverable>
              <Statistic
                title="Tổng số phòng"
                value={statistics.totalRooms}
                prefix={<HomeOutlined />}
                suffix={
                  <Text type="secondary" style={{ fontSize: 14 }}>
                    phòng
                  </Text>
                }
              />
              <Progress
                percent={statistics.occupancyRate}
                strokeColor="#52c41a"
                format={() => `${statistics.occupancyRate}% đang thuê`}
                size="small"
              />
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card hoverable>
              <Statistic
                title="Số người thuê"
                value={statistics.totalTenants}
                prefix={<UserOutlined />}
                suffix={
                  <Text type="secondary" style={{ fontSize: 14 }}>
                    người
                  </Text>
                }
              />
              <Space style={{ marginTop: 8 }}>
                <Text type="secondary">Đang hoạt động</Text>
              </Space>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card hoverable>
              <Statistic
                title="Doanh thu tháng này"
                value={statistics.monthlyRevenue}
                prefix={<DollarOutlined />}
                precision={0}
                formatter={(value) =>
                  new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                    maximumFractionDigits: 0,
                  }).format(Number(value))
                }
              />
              <Space style={{ marginTop: 8 }}>
                {statistics.revenueGrowth > 0 ? (
                  <Text type="success">
                    <RiseOutlined /> {statistics.revenueGrowth}%
                  </Text>
                ) : (
                  <Text type="danger">
                    <FallOutlined /> {Math.abs(statistics.revenueGrowth)}%
                  </Text>
                )}
                <Text type="secondary">so với tháng trước</Text>
              </Space>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Card hoverable>
              <Statistic
                title="Cần thu"
                value={statistics.pendingAmount}
                prefix={<ExclamationCircleOutlined />}
                precision={0}
                formatter={(value) =>
                  new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                    maximumFractionDigits: 0,
                  }).format(Number(value))
                }
              />
              <Space style={{ marginTop: 8 }}>
                <Text type="warning">{statistics.pendingPayments} hóa đơn</Text>
                <Text type="secondary">chưa thanh toán</Text>
              </Space>
            </Card>
          </Col>
        </Row>
      )}

      {/* Room Status and Recent Activities */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={8}>
          <Card
            title="Trạng thái phòng"
            extra={<a href="/rooms">Chi tiết</a>}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              {roomStatusData.map((item) => (
                <div key={item.status}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text>{item.status}</Text>
                    <Text strong>{item.count} phòng</Text>
                  </div>
                  <Progress
                    percent={item.percentage}
                    strokeColor={item.color}
                    showInfo={false}
                  />
                </div>
              ))}
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="Yêu cầu bảo trì"
            extra={<a href="/maintenance/requests">Xem tất cả</a>}
          >
            <List
              itemLayout="horizontal"
              dataSource={recentActivities?.recent_maintenance || []}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <Tag color="blue">{item.room_number}</Tag>
                        {renderPriorityTag(item.priority)}
                      </Space>
                    }
                    description={
                      <>
                        <Paragraph
                          ellipsis={{ rows: 1 }}
                          style={{ margin: '4px 0' }}
                        >
                          {item.title}
                        </Paragraph>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {dayjs(item.created_at).format('DD/MM/YYYY')}
                        </Text>
                      </>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="Hợp đồng gần đây"
            extra={<a href="/contracts">Xem tất cả</a>}
          >
            <List
              itemLayout="horizontal"
              dataSource={recentActivities?.recent_contracts || []}
              renderItem={(item: any) => (
                <List.Item>
                  <List.Item.Meta
                    title={
                      <Space>
                        <Tag color="purple">{item.room_number}</Tag>
                        <Tag color={item.status === 'active' ? 'green' : 'default'}>
                          {item.status === 'active' ? 'Đang hiệu lực' : 'Chờ duyệt'}
                        </Tag>
                      </Space>
                    }
                    description={
                      <>
                        <div>{item.tenant_name}</div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          Bắt đầu: {dayjs(item.start_date).format('DD/MM/YYYY')}
                        </Text>
                      </>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* Recent Payments Table */}
      <Card
        title="Thanh toán gần đây"
        extra={
          <Space>
            <Button icon={<FileTextOutlined />}>Xuất báo cáo</Button>
            <Button type="primary" href="/payments">
              Xem tất cả
            </Button>
          </Space>
        }
      >
        <Table
          columns={paymentColumns}
          dataSource={recentActivities?.recent_payments || []}
          pagination={false}
          rowKey="id"
        />
      </Card>
    </div>
  );
};

export default Dashboard;