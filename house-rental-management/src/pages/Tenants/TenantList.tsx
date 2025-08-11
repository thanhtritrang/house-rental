// src/pages/Tenants/TenantList.tsx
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
  message,
  Dropdown,
  Avatar,
  Tooltip,
  Badge,
  Descriptions,
  Drawer,
  Empty,
  Switch,
} from 'antd';
import {
  PlusOutlined,
  UserOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  MoreOutlined,
  PhoneOutlined,
  MailOutlined,
  HomeOutlined,
  IdcardOutlined,
  ManOutlined,
  WomanOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  FileTextOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { tenantService } from '@/services/tenantService';
import { useDebounce } from '@/hooks/useDebounce';
import { Tenant } from '@/types';

const { Title, Text } = Typography;
const { Search } = Input;

const TenantList: React.FC = () => {
  // State management
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);
  const [form] = Form.useForm();
  
  // Filters
  const [searchText, setSearchText] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('');
  
  // Pagination
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  // Debounce search
  const debouncedSearchText = useDebounce(searchText, 500);

  // Load data when filters change
  useEffect(() => {
    fetchTenants();
  }, [debouncedSearchText, activeFilter, pagination.current, pagination.pageSize]);

  // Fetch tenants
  const fetchTenants = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: pagination.current,
        limit: pagination.pageSize,
      };
      
      if (debouncedSearchText && debouncedSearchText.trim()) {
        params.search = debouncedSearchText.trim();
      }
      
      // Sử dụng is_active filter cho database
      if (activeFilter === 'active') {
        params.is_active = true;
      } else if (activeFilter === 'inactive') {
        params.is_active = false;
      }
      
      const response = await tenantService.getAllTenants(params);
      
      if (response) {
        if (response.data && Array.isArray(response.data)) {
          setTenants(response.data);
        } else if (Array.isArray(response)) {
          setTenants(response);
        } else {
          setTenants([]);
        }
        
        if (response.pagination) {
          setPagination(prev => ({
            ...prev,
            total: response.pagination.total || 0,
          }));
        }
      }
    } catch (error: any) {
      console.error('Failed to fetch tenants:', error);
      message.error(error.response?.data?.message || 'Không thể tải danh sách người thuê');
      setTenants([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle create
  const handleCreate = () => {
    setEditingTenant(null);
    form.resetFields();
    form.setFieldsValue({
      is_active: true,  // Default active
    });
    setIsModalOpen(true);
  };

  // Handle edit
  const handleEdit = (tenant: Tenant) => {
    setEditingTenant(tenant);
    form.setFieldsValue({
      full_name: tenant.full_name || '',
      id_card: tenant.id_card || '',
      phone: tenant.phone || '',
      email: tenant.email || '',
      date_of_birth: tenant.date_of_birth ? dayjs(tenant.date_of_birth) : null,
      gender: tenant.gender || undefined,
      address: tenant.permanent_address || '',  // Map permanent_address to address for form
      occupation: tenant.occupation || '',
      workplace: tenant.workplace || '',
      emergency_contact: tenant.emergency_contact || '',
      emergency_phone: tenant.emergency_phone || '',
      is_active: tenant.is_active !== false,  // Default true if undefined
    });
    setIsModalOpen(true);
  };

  // Handle view detail
  const handleViewDetail = async (tenant: Tenant) => {
    try {
      const freshData = await tenantService.getTenantById(tenant.id);
      setSelectedTenant(freshData);
    } catch (error) {
      setSelectedTenant(tenant);
    }
    setIsDetailDrawerOpen(true);
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    try {
      await tenantService.deleteTenant(id);
      message.success('Xóa người thuê thành công');
      fetchTenants();
      setSelectedRowKeys(prev => prev.filter(key => key !== id));
    } catch (error: any) {
      console.error('Failed to delete tenant:', error);
      message.error(error.response?.data?.message || 'Không thể xóa người thuê');
    }
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Prepare data
      const submitData: any = {
        full_name: values.full_name || null,
        id_card: values.id_card || null,
        phone: values.phone || null,
        email: values.email || null,
        gender: values.gender || null,
        address: values.address || null,  // Will be mapped to permanent_address in service
        occupation: values.occupation || null,
        workplace: values.workplace || null,
        emergency_contact: values.emergency_contact || null,
        emergency_phone: values.emergency_phone || null,
        status: values.is_active ? 'active' : 'inactive',  // Convert for service
      };
      
      // Format date
      if (values.date_of_birth) {
        submitData.date_of_birth = values.date_of_birth.format('YYYY-MM-DD');
      } else {
        submitData.date_of_birth = null;
      }
      
      // Call API
      if (editingTenant) {
        await tenantService.updateTenant(editingTenant.id, submitData);
        message.success('Cập nhật thông tin thành công');
      } else {
        await tenantService.createTenant(submitData);
        message.success('Thêm người thuê thành công');
      }
      
      setIsModalOpen(false);
      form.resetFields();
      fetchTenants();
    } catch (error: any) {
      console.error('Failed to save tenant:', error);
      
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        Object.keys(errors).forEach(key => {
          message.error(`${key}: ${errors[key]}`);
        });
      } else {
        message.error(error.response?.data?.message || 'Không thể lưu thông tin');
      }
    }
  };

  // Table columns
  const columns: ColumnsType<Tenant> = [
    {
      title: 'Người thuê',
      key: 'tenant',
      width: 250,
      fixed: 'left',
      render: (_, record) => (
        <Space>
          <Avatar 
            icon={<UserOutlined />} 
            style={{ 
              backgroundColor: record.gender === 'female' ? '#ff4d4f' : '#1890ff' 
            }}
          >
            {record.full_name?.charAt(0).toUpperCase() || 'U'}
          </Avatar>
          <div>
            <div style={{ fontWeight: 500 }}>
              {record.full_name || 'Chưa có tên'}
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              <IdcardOutlined /> {record.id_card || 'Chưa có CMND'}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Liên hệ',
      key: 'contact',
      width: 200,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          {record.phone && (
            <Space size={4}>
              <PhoneOutlined style={{ fontSize: 12 }} />
              <Text>{record.phone}</Text>
            </Space>
          )}
          {record.email && (
            <Space size={4}>
              <MailOutlined style={{ fontSize: 12 }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {record.email}
              </Text>
            </Space>
          )}
        </Space>
      ),
    },
    {
      title: 'Phòng',
      key: 'room',
      width: 120,
      render: (_, record) => {
        // Phòng thông tin từ join với contracts
        const roomNumber = record.room?.room_number || record.room_number;
        return roomNumber ? (
          <Tag color="blue" icon={<HomeOutlined />}>
            {roomNumber}
          </Tag>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>
            Chưa có phòng
          </Text>
        );
      },
    },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
      width: 100,
      render: (gender: string) => {
        if (!gender) return <Text type="secondary">-</Text>;
        
        const config = {
          male: { icon: <ManOutlined />, text: 'Nam', color: 'blue' },
          female: { icon: <WomanOutlined />, text: 'Nữ', color: 'pink' },
          other: { icon: <UserOutlined />, text: 'Khác', color: 'default' },
        };
        const item = config[gender as keyof typeof config] || config.other;
        return (
          <Tag color={item.color} icon={item.icon}>
            {item.text}
          </Tag>
        );
      },
    },
    {
      title: 'Nghề nghiệp',
      dataIndex: 'occupation',
      key: 'occupation',
      width: 150,
      render: (text: string) => text || <Text type="secondary">-</Text>,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 120,
      render: (_, record) => {
        // Hiển thị dựa trên is_active và contract status
        if (record.is_active === false) {
          return (
            <Badge status="default" text={
              <Space size={4}>
                <CloseCircleOutlined />
                <span>Không hoạt động</span>
              </Space>
            } />
          );
        }
        
        // Nếu có contract active
        if (record.contract_status === 'active') {
          return (
            <Badge status="success" text={
              <Space size={4}>
                <CheckCircleOutlined />
                <span>Đang thuê</span>
              </Space>
            } />
          );
        }
        
        // Active nhưng không có contract
        return (
          <Badge status="processing" text={
            <Space size={4}>
              <CheckCircleOutlined />
              <span>Sẵn sàng</span>
            </Space>
          } />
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
            />
          </Tooltip>
          <Dropdown
            menu={{
              items: [
                {
                  key: 'contract',
                  label: 'Xem hợp đồng',
                  icon: <FileTextOutlined />,
                  disabled: !record.contract_id,
                },
                { type: 'divider' },
                {
                  key: 'delete',
                  label: 'Xóa',
                  icon: <DeleteOutlined />,
                  danger: true,
                  onClick: () => {
                    Modal.confirm({
                      title: 'Xác nhận xóa',
                      content: `Bạn có chắc chắn muốn xóa người thuê "${record.full_name}"?`,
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
            <UserOutlined /> Quản lý người thuê
          </Title>
        </Col>
        <Col>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchTenants}
              loading={loading}
            >
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              Thêm người thuê
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Main content */}
      <Card>
        {/* Filters */}
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col flex="auto">
            <Search
              placeholder="Tìm kiếm theo tên, CMND/CCCD, số điện thoại..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={(value) => setSearchText(value)}
            />
          </Col>
          <Col>
            <Select
              placeholder="Lọc trạng thái"
              style={{ width: 160 }}
              size="large"
              allowClear
              value={activeFilter}
              onChange={setActiveFilter}
            >
              <Select.Option value="active">
                <Space>
                  <CheckCircleOutlined />
                  Đang hoạt động
                </Space>
              </Select.Option>
              <Select.Option value="inactive">
                <Space>
                  <CloseCircleOutlined />
                  Không hoạt động
                </Space>
              </Select.Option>
            </Select>
          </Col>
        </Row>

        {/* Table */}
        <Table
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
          }}
          columns={columns}
          dataSource={tenants}
          loading={loading}
          rowKey="id"
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} người thuê`,
            onChange: (page, pageSize) => {
              setPagination(prev => ({
                ...prev,
                current: page,
                pageSize: pageSize || 10,
              }));
            },
          }}
          scroll={{ x: 1200 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Chưa có người thuê nào"
              />
            ),
          }}
        />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={editingTenant ? 'Cập nhật thông tin người thuê' : 'Thêm người thuê mới'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setEditingTenant(null);
        }}
        width={700}
        confirmLoading={loading}
        okText={editingTenant ? 'Cập nhật' : 'Thêm mới'}
        cancelText="Hủy"
      >
        <Form 
          form={form} 
          layout="vertical"
          requiredMark="optional"
          initialValues={{
            is_active: true,
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="full_name"
                label="Họ và tên"
                rules={[
                  { required: true, message: 'Vui lòng nhập họ tên!' },
                  { min: 3, message: 'Họ tên phải có ít nhất 3 ký tự!' },
                ]}
              >
                <Input 
                  placeholder="Nguyễn Văn A" 
                  prefix={<UserOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="id_card"
                label="CMND/CCCD"
                rules={[
                  { required: true, message: 'Vui lòng nhập CMND/CCCD!' },
                  { pattern: /^\d{9,12}$/, message: 'CMND/CCCD phải có 9-12 số!' }
                ]}
              >
                <Input 
                  placeholder="001234567890"
                  prefix={<IdcardOutlined />}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="phone"
                label="Số điện thoại"
                rules={[
                  { required: true, message: 'Vui lòng nhập số điện thoại!' },
                  { 
                    pattern: /^(0[3|5|7|8|9])+([0-9]{8})$/, 
                    message: 'Số điện thoại không hợp lệ!' 
                  }
                ]}
              >
                <Input 
                  placeholder="0901234567"
                  prefix={<PhoneOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { type: 'email', message: 'Email không hợp lệ!' }
                ]}
              >
                <Input 
                  placeholder="email@example.com"
                  prefix={<MailOutlined />}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="date_of_birth"
                label="Ngày sinh"
              >
                <DatePicker 
                  style={{ width: '100%' }} 
                  format="DD/MM/YYYY"
                  placeholder="Chọn ngày sinh"
                  disabledDate={(current) => {
                    return current && current > dayjs().endOf('day');
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="gender"
                label="Giới tính"
              >
                <Select placeholder="Chọn giới tính">
                  <Select.Option value="male">
                    <Space>
                      <ManOutlined />
                      Nam
                    </Space>
                  </Select.Option>
                  <Select.Option value="female">
                    <Space>
                      <WomanOutlined />
                      Nữ
                    </Space>
                  </Select.Option>
                  <Select.Option value="other">
                    <Space>
                      <UserOutlined />
                      Khác
                    </Space>
                  </Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="is_active"
                label="Trạng thái"
                valuePropName="checked"
              >
                <Switch 
                  checkedChildren="Hoạt động" 
                  unCheckedChildren="Không hoạt động"
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="address"
            label="Địa chỉ thường trú"
          >
            <Input.TextArea 
              rows={2} 
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
              showCount
              maxLength={200}
            />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="occupation"
                label="Nghề nghiệp"
              >
                <Input placeholder="VD: Nhân viên văn phòng" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="workplace"
                label="Nơi làm việc"
              >
                <Input placeholder="VD: Công ty ABC" />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="emergency_contact"
                label="Người liên hệ khẩn cấp"
              >
                <Input 
                  placeholder="Họ tên người liên hệ"
                  prefix={<UserOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="emergency_phone"
                label="SĐT khẩn cấp"
                rules={[
                  { 
                    pattern: /^(0[3|5|7|8|9])+([0-9]{8})$/, 
                    message: 'Số điện thoại không hợp lệ!' 
                  }
                ]}
              >
                <Input 
                  placeholder="0901234567"
                  prefix={<PhoneOutlined />}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title="Thông tin chi tiết người thuê"
        placement="right"
        width={600}
        open={isDetailDrawerOpen}
        onClose={() => {
          setIsDetailDrawerOpen(false);
          setSelectedTenant(null);
        }}
      >
        {selectedTenant && (
          <div>
            {/* Avatar section */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Avatar 
                size={80} 
                icon={<UserOutlined />} 
                style={{ 
                  backgroundColor: selectedTenant.gender === 'female' ? '#ff4d4f' : '#1890ff' 
                }}
              >
                {selectedTenant.full_name?.charAt(0).toUpperCase() || 'U'}
              </Avatar>
              <Title level={4} style={{ marginTop: 16, marginBottom: 4 }}>
                {selectedTenant.full_name || 'Chưa có tên'}
              </Title>
              <Text type="secondary">
                <IdcardOutlined /> {selectedTenant.id_card || 'Chưa có CMND'}
              </Text>
            </div>
            
            {/* Details */}
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Số điện thoại">
                {selectedTenant.phone ? (
                  <Space>
                    <PhoneOutlined />
                    {selectedTenant.phone}
                  </Space>
                ) : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedTenant.email ? (
                  <Space>
                    <MailOutlined />
                    {selectedTenant.email}
                  </Space>
                ) : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Ngày sinh">
                {selectedTenant.date_of_birth ? 
                  dayjs(selectedTenant.date_of_birth).format('DD/MM/YYYY') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Giới tính">
                {selectedTenant.gender ? (
                  <Tag color={
                    selectedTenant.gender === 'male' ? 'blue' : 
                    selectedTenant.gender === 'female' ? 'pink' : 'default'
                  }>
                    {selectedTenant.gender === 'male' ? 'Nam' : 
                     selectedTenant.gender === 'female' ? 'Nữ' : 'Khác'}
                  </Tag>
                ) : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Địa chỉ thường trú">
                {selectedTenant.permanent_address || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Nghề nghiệp">
                {selectedTenant.occupation || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Nơi làm việc">
                {selectedTenant.workplace || '-'}
              </Descriptions.Item>
              {selectedTenant.room && (
                <Descriptions.Item label="Phòng đang thuê">
                  <Tag color="blue" icon={<HomeOutlined />}>
                    {selectedTenant.room.room_number}
                  </Tag>
                </Descriptions.Item>
              )}
              {selectedTenant.checkin_date && (
                <Descriptions.Item label="Ngày nhận phòng">
                  {dayjs(selectedTenant.checkin_date).format('DD/MM/YYYY')}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Người liên hệ khẩn cấp">
                {selectedTenant.emergency_contact || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="SĐT khẩn cấp">
                {selectedTenant.emergency_phone || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Switch 
                  checked={selectedTenant.is_active}
                  checkedChildren="Hoạt động"
                  unCheckedChildren="Không hoạt động"
                  disabled
                />
              </Descriptions.Item>
              <Descriptions.Item label="Ngày tạo">
                {selectedTenant.created_at ? 
                  dayjs(selectedTenant.created_at).format('DD/MM/YYYY HH:mm') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Cập nhật lần cuối">
                {selectedTenant.updated_at ? 
                  dayjs(selectedTenant.updated_at).format('DD/MM/YYYY HH:mm') : '-'}
              </Descriptions.Item>
            </Descriptions>
            
            {/* Actions */}
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Space>
                <Button 
                  icon={<EditOutlined />} 
                  onClick={() => {
                    setIsDetailDrawerOpen(false);
                    handleEdit(selectedTenant);
                  }}
                >
                  Chỉnh sửa
                </Button>
                {selectedTenant.contract_id && (
                  <Button icon={<FileTextOutlined />}>
                    Xem hợp đồng
                  </Button>
                )}
              </Space>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default TenantList;