// src/pages/Contracts/ContractList.tsx
import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Typography,
  Row,
  Col,
  Input,
  Select,
  Modal,
  Form,
  DatePicker,
  InputNumber,
  message,
  Dropdown,
  Tooltip,
  Badge,
  Descriptions,
  Drawer,
  Empty,
  Statistic,
  Alert,
} from 'antd';
import {
  PlusOutlined,
  FileTextOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  MoreOutlined,
  UserOutlined,
  HomeOutlined,
  CalendarOutlined,
  DollarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  DownloadOutlined,
  PrinterOutlined,
  FilePdfOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { contractService } from '@/services/contractService';
import { tenantService } from '@/services/tenantService';
import { roomService } from '@/services/roomService';
import { useDebounce } from '@/hooks/useDebounce';
import { RentalContract, Tenant, Room } from '@/types';

const { Title, Text } = Typography;
const { Search } = Input;
const { RangePicker } = DatePicker;

const ContractList: React.FC = () => {
  // State management
  const [contracts, setContracts] = useState<RentalContract[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<RentalContract | null>(null);
  const [selectedContract, setSelectedContract] = useState<RentalContract | null>(null);
  const [form] = Form.useForm();
  
  // Filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  
  // Pagination
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // Statistics
  const [statistics, setStatistics] = useState({
    total: 0,
    active: 0,
    expired: 0,
    pending: 0,
  });

  const debouncedSearchText = useDebounce(searchText, 500);

  // Load data when filters change
  useEffect(() => {
    fetchContracts();
  }, [debouncedSearchText, statusFilter, dateRange, pagination.current, pagination.pageSize]);

  // Load tenants and rooms for dropdowns
  useEffect(() => {
    fetchTenants();
    fetchAvailableRooms();
  }, []);

  // Fetch contracts
  const fetchContracts = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: pagination.current,
        limit: pagination.pageSize,
      };
      
      if (debouncedSearchText) {
        params.search = debouncedSearchText;
      }
      
      if (statusFilter) {
        params.status = statusFilter;
      }
      
      if (dateRange && dateRange[0] && dateRange[1]) {
        params.start_date = dateRange[0].format('YYYY-MM-DD');
        params.end_date = dateRange[1].format('YYYY-MM-DD');
      }
      
      const response = await contractService.getAllContracts(params);
      
      if (response) {
        if (response.data && Array.isArray(response.data)) {
          setContracts(response.data);
        } else if (Array.isArray(response)) {
          setContracts(response);
        } else {
          setContracts([]);
        }
        
        if (response.pagination) {
          setPagination(prev => ({
            ...prev,
            total: response.pagination.total || 0,
          }));
        }
        
        if (response.statistics) {
          setStatistics(response.statistics);
        }
      }
    } catch (error: any) {
      console.error('Failed to fetch contracts:', error);
      message.error('Không thể tải danh sách hợp đồng');
      setContracts([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch tenants for dropdown
  const fetchTenants = async () => {
    try {
      const response = await tenantService.getAllTenants({ is_active: true });
      if (response.data) {
        setTenants(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch tenants:', error);
    }
  };

  // Fetch available rooms
  const fetchAvailableRooms = async () => {
    try {
      const response = await roomService.getAllRooms({ status: 'available' });
      if (response.data) {
        setRooms(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
    }
  };

  // Handle create
  const handleCreate = () => {
    setEditingContract(null);
    form.resetFields();
    form.setFieldsValue({
      payment_day: 5,
      status: 'pending',
    });
    setIsModalOpen(true);
  };

  // Handle edit
  const handleEdit = (contract: RentalContract) => {
    setEditingContract(contract);
    form.setFieldsValue({
      ...contract,
      start_date: contract.start_date ? dayjs(contract.start_date) : null,
      end_date: contract.end_date ? dayjs(contract.end_date) : null,
    });
    setIsModalOpen(true);
  };

  // Handle view detail
  const handleViewDetail = async (contract: RentalContract) => {
    try {
      const freshData = await contractService.getContractById(contract.id);
      setSelectedContract(freshData);
    } catch (error) {
      setSelectedContract(contract);
    }
    setIsDetailDrawerOpen(true);
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    try {
      await contractService.deleteContract(id);
      message.success('Xóa hợp đồng thành công');
      fetchContracts();
    } catch (error: any) {
      console.error('Failed to delete contract:', error);
      message.error('Không thể xóa hợp đồng');
    }
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Format dates
      const submitData: any = {
        ...values,
        start_date: values.start_date.format('YYYY-MM-DD'),
        end_date: values.end_date ? values.end_date.format('YYYY-MM-DD') : null,
      };
      
      if (editingContract) {
        await contractService.updateContract(editingContract.id, submitData);
        message.success('Cập nhật hợp đồng thành công');
      } else {
        // Generate contract number if not provided
        if (!submitData.contract_number) {
          const now = dayjs();
          submitData.contract_number = `HD${now.format('YYYYMMDD')}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        }
        await contractService.createContract(submitData);
        message.success('Tạo hợp đồng thành công');
      }
      
      setIsModalOpen(false);
      form.resetFields();
      fetchContracts();
    } catch (error: any) {
      console.error('Failed to save contract:', error);
      message.error('Không thể lưu hợp đồng');
    }
  };

  // Handle status update
  const handleStatusUpdate = async (id: number, status: string) => {
    try {
      await contractService.updateContractStatus(id, status);
      message.success('Cập nhật trạng thái thành công');
      fetchContracts();
    } catch (error) {
      message.error('Không thể cập nhật trạng thái');
    }
  };

  // Handle terminate contract
  const handleTerminate = (contract: RentalContract) => {
    Modal.confirm({
      title: 'Xác nhận kết thúc hợp đồng',
      content: (
        <div>
          <p>Bạn có chắc chắn muốn kết thúc hợp đồng <strong>{contract.contract_number}</strong>?</p>
          <Alert
            message="Lưu ý"
            description="Sau khi kết thúc, hợp đồng sẽ không thể kích hoạt lại."
            type="warning"
            showIcon
          />
        </div>
      ),
      okText: 'Kết thúc',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await contractService.terminateContract(contract.id, {
            termination_date: dayjs().format('YYYY-MM-DD'),
            reason: 'Kết thúc theo yêu cầu',
          });
          message.success('Đã kết thúc hợp đồng');
          fetchContracts();
        } catch (error) {
          message.error('Không thể kết thúc hợp đồng');
        }
      },
    });
  };

  // Status configuration
  const statusConfig = {
    active: { color: 'success', text: 'Đang hiệu lực', icon: <CheckCircleOutlined /> },
    pending: { color: 'processing', text: 'Chờ ký', icon: <ClockCircleOutlined /> },
    expired: { color: 'default', text: 'Đã hết hạn', icon: <CloseCircleOutlined /> },
    terminated: { color: 'error', text: 'Đã kết thúc', icon: <ExclamationCircleOutlined /> },
  };

  // Table columns
  const columns: ColumnsType<RentalContract> = [
    {
      title: 'Số hợp đồng',
      dataIndex: 'contract_number',
      key: 'contract_number',
      width: 150,
      fixed: 'left',
      render: (text: string) => (
        <Space>
          <FileTextOutlined />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: 'Người thuê',
      key: 'tenant',
      width: 200,
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} size="small" />
          <div>
            <div>{record.tenant?.full_name || 'N/A'}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.tenant?.phone || ''}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Phòng',
      key: 'room',
      width: 100,
      render: (_, record) => (
        <Tag color="blue" icon={<HomeOutlined />}>
          {record.room?.room_number || `Room ${record.room_id}`}
        </Tag>
      ),
    },
    {
      title: 'Thời hạn',
      key: 'duration',
      width: 200,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            <CalendarOutlined /> Từ: {dayjs(record.start_date).format('DD/MM/YYYY')}
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            <CalendarOutlined /> Đến: {record.end_date ? dayjs(record.end_date).format('DD/MM/YYYY') : 'Không xác định'}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Giá thuê',
      dataIndex: 'monthly_rent',
      key: 'monthly_rent',
      width: 120,
      render: (amount: number) => (
        <Text strong>
          {new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
          }).format(amount)}
        </Text>
      ),
    },
    {
      title: 'Tiền cọc',
      dataIndex: 'deposit_amount',
      key: 'deposit_amount',
      width: 120,
      render: (amount: number) => (
        <Text>
          {new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
          }).format(amount)}
        </Text>
      ),
    },
    {
      title: 'Ngày thanh toán',
      dataIndex: 'payment_day',
      key: 'payment_day',
      width: 120,
      align: 'center',
      render: (day: number) => (
        <Tag color="orange">Ngày {day} hàng tháng</Tag>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: string) => {
        const config = statusConfig[status as keyof typeof statusConfig];
        return (
          <Badge 
            status={config.color as any} 
            text={
              <Space size={4}>
                {config.icon}
                <span>{config.text}</span>
              </Space>
            } 
          />
        );
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      fixed: 'right',
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Xem chi tiết">
            <Button 
              type="text" 
              size="small"
              icon={<EyeOutlined />} 
              onClick={() => handleViewDetail(record)} 
            />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button 
              type="text" 
              size="small"
              icon={<EditOutlined />} 
              onClick={() => handleEdit(record)}
              disabled={record.status === 'terminated'}
            />
          </Tooltip>
          <Dropdown
            menu={{
              items: [
                {
                  key: 'print',
                  label: 'In hợp đồng',
                  icon: <PrinterOutlined />,
                },
                {
                  key: 'download',
                  label: 'Tải xuống PDF',
                  icon: <FilePdfOutlined />,
                },
                { type: 'divider' },
                {
                  key: 'renew',
                  label: 'Gia hạn',
                  icon: <SyncOutlined />,
                  disabled: record.status !== 'active',
                },
                {
                  key: 'terminate',
                  label: 'Kết thúc',
                  icon: <CloseCircleOutlined />,
                  danger: true,
                  disabled: record.status !== 'active',
                  onClick: () => handleTerminate(record),
                },
                { type: 'divider' },
                {
                  key: 'delete',
                  label: 'Xóa',
                  icon: <DeleteOutlined />,
                  danger: true,
                  disabled: record.status === 'active',
                  onClick: () => {
                    Modal.confirm({
                      title: 'Xác nhận xóa',
                      content: `Bạn có chắc chắn muốn xóa hợp đồng ${record.contract_number}?`,
                      okText: 'Xóa',
                      cancelText: 'Hủy',
                      okButtonProps: { danger: true },
                      onOk: () => handleDelete(record.id),
                    });
                  },
                },
              ],
            }}
            trigger={['click']}
          >
            <Button 
              type="text" 
              size="small"
              icon={<MoreOutlined />} 
            />
          </Dropdown>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '0 24px' }}>
      {/* Header */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={2} style={{ margin: 0 }}>
            <FileTextOutlined /> Quản lý hợp đồng
          </Title>
        </Col>
        <Col>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchContracts}
              loading={loading}
            >
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              Tạo hợp đồng mới
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tổng hợp đồng"
              value={statistics.total}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Đang hiệu lực"
              value={statistics.active}
              valueStyle={{ color: '#3f8600' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Chờ ký"
              value={statistics.pending}
              valueStyle={{ color: '#1890ff' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Đã hết hạn"
              value={statistics.expired}
              valueStyle={{ color: '#cf1322' }}
              prefix={<CloseCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Main content */}
      <Card>
        {/* Filters */}
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col flex="auto">
            <Search
              placeholder="Tìm kiếm theo số hợp đồng, tên người thuê, số phòng..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </Col>
          <Col>
            <Select
              placeholder="Lọc trạng thái"
              style={{ width: 160 }}
              size="large"
              allowClear
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Select.Option value="active">Đang hiệu lực</Select.Option>
              <Select.Option value="pending">Chờ ký</Select.Option>
              <Select.Option value="expired">Đã hết hạn</Select.Option>
              <Select.Option value="terminated">Đã kết thúc</Select.Option>
            </Select>
          </Col>
          <Col>
            <RangePicker
              size="large"
              placeholder={['Từ ngày', 'Đến ngày']}
              onChange={(dates) => setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null])}
            />
          </Col>
        </Row>

        {/* Table */}
        <Table
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
          }}
          columns={columns}
          dataSource={contracts}
          loading={loading}
          rowKey="id"
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} hợp đồng`,
            onChange: (page, pageSize) => {
              setPagination(prev => ({
                ...prev,
                current: page,
                pageSize: pageSize || 10,
              }));
            },
          }}
          scroll={{ x: 1400 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Chưa có hợp đồng nào"
              />
            ),
          }}
        />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={editingContract ? 'Cập nhật hợp đồng' : 'Tạo hợp đồng mới'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setEditingContract(null);
        }}
        width={800}
        confirmLoading={loading}
        okText={editingContract ? 'Cập nhật' : 'Tạo mới'}
        cancelText="Hủy"
      >
        <Form 
          form={form} 
          layout="vertical"
          requiredMark="optional"
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="contract_number"
                label="Số hợp đồng"
                tooltip="Để trống để tự động tạo"
              >
                <Input 
                  placeholder="HD20240101001" 
                  prefix={<FileTextOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="Trạng thái"
                initialValue="pending"
              >
                <Select>
                  <Select.Option value="pending">Chờ ký</Select.Option>
                  <Select.Option value="active">Đang hiệu lực</Select.Option>
                  <Select.Option value="expired">Đã hết hạn</Select.Option>
                  <Select.Option value="terminated">Đã kết thúc</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="tenant_id"
                label="Người thuê"
                rules={[{ required: true, message: 'Vui lòng chọn người thuê!' }]}
              >
                <Select
                  placeholder="Chọn người thuê"
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={tenants.map(tenant => ({
                    value: tenant.id,
                    label: `${tenant.full_name} - ${tenant.phone}`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="room_id"
                label="Phòng"
                rules={[{ required: true, message: 'Vui lòng chọn phòng!' }]}
              >
                <Select
                  placeholder="Chọn phòng"
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={rooms.map(room => ({
                    value: room.id,
                    label: `${room.room_number} - ${new Intl.NumberFormat('vi-VN', {
                      style: 'currency',
                      currency: 'VND',
                    }).format(room.base_price)}`,
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="start_date"
                label="Ngày bắt đầu"
                rules={[{ required: true, message: 'Vui lòng chọn ngày bắt đầu!' }]}
              >
                <DatePicker 
                  style={{ width: '100%' }}
                  format="DD/MM/YYYY"
                  placeholder="Chọn ngày bắt đầu"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="end_date"
                label="Ngày kết thúc"
                tooltip="Để trống nếu hợp đồng không xác định thời hạn"
              >
                <DatePicker 
                  style={{ width: '100%' }}
                  format="DD/MM/YYYY"
                  placeholder="Chọn ngày kết thúc"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="monthly_rent"
                label="Giá thuê hàng tháng (VNĐ)"
                rules={[{ required: true, message: 'Vui lòng nhập giá thuê!' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  step={100000}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  placeholder="3,500,000"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="deposit_amount"
                label="Tiền cọc (VNĐ)"
                rules={[{ required: true, message: 'Vui lòng nhập tiền cọc!' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  step={100000}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  placeholder="7,000,000"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="payment_day"
                label="Ngày thanh toán hàng tháng"
                initialValue={5}
                rules={[{ required: true, message: 'Vui lòng chọn ngày thanh toán!' }]}
              >
                <Select>
                  {[...Array(28)].map((_, i) => (
                    <Select.Option key={i + 1} value={i + 1}>
                      Ngày {i + 1} hàng tháng
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="notes"
            label="Ghi chú"
          >
            <Input.TextArea 
              rows={3} 
              placeholder="Ghi chú thêm về hợp đồng..."
              showCount
              maxLength={500}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title="Chi tiết hợp đồng"
        placement="right"
        width={700}
        open={isDetailDrawerOpen}
        onClose={() => {
          setIsDetailDrawerOpen(false);
          setSelectedContract(null);
        }}
        extra={
          <Space>
            <Button icon={<PrinterOutlined />}>In</Button>
            <Button icon={<DownloadOutlined />}>Tải PDF</Button>
          </Space>
        }
      >
        {selectedContract && (
          <div>
            {/* Contract header */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Title level={4}>HỢP ĐỒNG THUÊ PHÒNG</Title>
              <Text strong>{selectedContract.contract_number}</Text>
            </div>

            {/* Contract details */}
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Số hợp đồng" span={2}>
                <Text strong>{selectedContract.contract_number}</Text>
              </Descriptions.Item>
              
              <Descriptions.Item label="Trạng thái" span={2}>
                <Badge 
                  status={statusConfig[selectedContract.status as keyof typeof statusConfig]?.color as any} 
                  text={statusConfig[selectedContract.status as keyof typeof statusConfig]?.text} 
                />
              </Descriptions.Item>

              <Descriptions.Item label="Người thuê">
                {selectedContract.tenant?.full_name || 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="CMND/CCCD">
                {selectedContract.tenant?.id_card || 'N/A'}
              </Descriptions.Item>

              <Descriptions.Item label="Số điện thoại">
                {selectedContract.tenant?.phone || 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedContract.tenant?.email || 'N/A'}
              </Descriptions.Item>

              <Descriptions.Item label="Phòng">
                <Tag color="blue">
                  {selectedContract.room?.room_number || `Room ${selectedContract.room_id}`}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Diện tích">
                {selectedContract.room?.area ? `${selectedContract.room.area} m²` : 'N/A'}
              </Descriptions.Item>

              <Descriptions.Item label="Ngày bắt đầu">
                {dayjs(selectedContract.start_date).format('DD/MM/YYYY')}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày kết thúc">
                {selectedContract.end_date ? 
                  dayjs(selectedContract.end_date).format('DD/MM/YYYY') : 
                  'Không xác định'}
              </Descriptions.Item>

              <Descriptions.Item label="Giá thuê hàng tháng">
                <Text strong style={{ color: '#cf1322' }}>
                  {new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                  }).format(selectedContract.monthly_rent)}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Tiền cọc">
                <Text strong>
                  {new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                  }).format(selectedContract.deposit_amount)}
                </Text>
              </Descriptions.Item>

              <Descriptions.Item label="Ngày thanh toán">
                <Tag color="orange">
                  Ngày {selectedContract.payment_day} hàng tháng
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Người tạo">
                {selectedContract.created_by ? `User ${selectedContract.created_by}` : 'System'}
              </Descriptions.Item>

              <Descriptions.Item label="Ngày tạo">
                {dayjs(selectedContract.created_at).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="Cập nhật lần cuối">
                {dayjs(selectedContract.updated_at).format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>

              {selectedContract.notes && (
                <Descriptions.Item label="Ghi chú" span={2}>
                  {selectedContract.notes}
                </Descriptions.Item>
              )}
            </Descriptions>

            {/* Actions */}
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Space>
                <Button 
                  icon={<EditOutlined />} 
                  onClick={() => {
                    setIsDetailDrawerOpen(false);
                    handleEdit(selectedContract);
                  }}
                  disabled={selectedContract.status === 'terminated'}
                >
                  Chỉnh sửa
                </Button>
                {selectedContract.status === 'active' && (
                  <>
                    <Button icon={<SyncOutlined />}>
                      Gia hạn
                    </Button>
                    <Button 
                      danger
                      icon={<CloseCircleOutlined />}
                      onClick={() => handleTerminate(selectedContract)}
                    >
                      Kết thúc
                    </Button>
                  </>
                )}
              </Space>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default ContractList;