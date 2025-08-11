// src/pages/Rooms/RoomList.tsx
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
  Badge,
  Dropdown,
  Modal,
  Form,
  InputNumber,
  message,
  Empty,
  Drawer,
  Descriptions,
  Tooltip,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  MoreOutlined,
  HomeOutlined,
  ReloadOutlined,
  DollarOutlined,
  ExpandOutlined,
  TeamOutlined,
  WifiOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { roomService } from '@/services/roomService';
import { useDebounce } from '@/hooks/useDebounce';
import { Room } from '@/types';

const { Title, Text } = Typography;
const { Search } = Input;

interface RoomListProps {
  filterStatus?: string;
}

const RoomList: React.FC<RoomListProps> = ({ filterStatus }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [form] = Form.useForm();
  
  // Filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState(filterStatus || '');
  const [floorFilter, setFloorFilter] = useState<number | undefined>();
  const [typeFilter, setTypeFilter] = useState('');
  
  // Update filter when prop changes
  useEffect(() => {
    setStatusFilter(filterStatus || '');
  }, [filterStatus]);

  // Pagination
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const debouncedSearchText = useDebounce(searchText, 500);

  useEffect(() => {
    fetchRooms();
  }, [debouncedSearchText, statusFilter, floorFilter, typeFilter, pagination.current, pagination.pageSize]);

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: pagination.current,
        limit: pagination.pageSize,
      };
      
      // Only add params if they have values
      if (debouncedSearchText) {
        params.search = debouncedSearchText;
      }
      if (statusFilter) {
        params.status = statusFilter;
      }
      if (floorFilter !== undefined) {
        params.floor = floorFilter;
      }
      if (typeFilter) {
        params.room_type = typeFilter;
      }
      
      console.log('Fetching rooms with params:', params);
      const response = await roomService.getAllRooms(params);
      console.log('Rooms response:', response);
      
      // Handle different response structures
      if (response) {
        if (response.data && Array.isArray(response.data)) {
          setRooms(response.data);
        } else if (Array.isArray(response)) {
          setRooms(response);
        } else {
          setRooms([]);
        }
        
        if (response.pagination) {
          setPagination(prev => ({
            ...prev,
            total: response.pagination.total || 0,
          }));
        }
      }
    } catch (error: any) {
      console.error('Failed to fetch rooms:', error);
      message.error(error.response?.data?.message || 'Không thể tải danh sách phòng');
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingRoom(null);
    form.resetFields();
    form.setFieldsValue({
      status: 'available',
      max_occupants: 2,
      current_occupants: 0,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (room: Room) => {
    console.log('Editing room:', room);
    setEditingRoom(room);
    
    // Set form values with proper handling
    form.setFieldsValue({
      room_number: room.room_number,
      floor: room.floor,
      area: room.area,
      room_type: room.room_type,
      base_price: room.base_price,
      max_occupants: room.max_occupants || 2,
      current_occupants: room.current_occupants || 0,
      status: room.status || 'available',
      amenities: Array.isArray(room.amenities) ? room.amenities : 
                 typeof room.amenities === 'string' ? JSON.parse(room.amenities) : [],
      description: room.description,
    });
    
    setIsModalOpen(true);
  };

  const handleViewDetail = (room: Room) => {
    console.log('Viewing room:', room);
    setSelectedRoom(room);
    setIsDetailDrawerOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await roomService.deleteRoom(id);
      message.success('Xóa phòng thành công');
      fetchRooms();
      
      // Remove from selection if deleted
      setSelectedRowKeys(prev => prev.filter(key => key !== id));
    } catch (error: any) {
      console.error('Failed to delete room:', error);
      message.error(error.response?.data?.message || 'Không thể xóa phòng');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitLoading(true);
      
      console.log('Form values:', values);
      
      // Prepare data for submission
      const submitData = {
        ...values,
        amenities: values.amenities || [],
        max_occupants: values.max_occupants || 2,
        current_occupants: values.current_occupants || 0,
      };
      
      if (editingRoom) {
        console.log('Updating room:', editingRoom.id, submitData);
        await roomService.updateRoom(editingRoom.id, submitData);
        message.success('Cập nhật phòng thành công');
      } else {
        console.log('Creating room:', submitData);
        await roomService.createRoom(submitData);
        message.success('Thêm phòng thành công');
      }
      
      setIsModalOpen(false);
      form.resetFields();
      setEditingRoom(null);
      fetchRooms();
    } catch (error: any) {
      console.error('Failed to save room:', error);
      
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        Object.keys(errors).forEach(key => {
          message.error(`${key}: ${errors[key]}`);
        });
      } else {
        message.error(error.response?.data?.message || 'Không thể lưu thông tin phòng');
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await roomService.updateRoomStatus(id, status);
      message.success('Cập nhật trạng thái thành công');
      fetchRooms();
    } catch (error: any) {
      console.error('Failed to update status:', error);
      message.error(error.response?.data?.message || 'Không thể cập nhật trạng thái');
    }
  };

  const statusConfig = {
    available: { color: 'success', text: 'Trống' },
    occupied: { color: 'processing', text: 'Đang thuê' },
    maintenance: { color: 'warning', text: 'Bảo trì' },
    reserved: { color: 'default', text: 'Đã đặt' },
  };

  const typeConfig = {
    single: { text: 'Phòng đơn', color: 'blue' },
    double: { text: 'Phòng đôi', color: 'green' },
    triple: { text: 'Phòng ba', color: 'orange' },
    studio: { text: 'Studio', color: 'purple' },
  };

  const columns: ColumnsType<Room> = [
    {
      title: 'Số phòng',
      dataIndex: 'room_number',
      key: 'room_number',
      width: 120,
      fixed: 'left',
      render: (text) => (
        <Tag color="blue" icon={<HomeOutlined />}>
          {text}
        </Tag>
      ),
    },
    {
      title: 'Tầng',
      dataIndex: 'floor',
      key: 'floor',
      width: 80,
      align: 'center',
      sorter: (a, b) => a.floor - b.floor,
    },
    {
      title: 'Diện tích',
      dataIndex: 'area',
      key: 'area',
      width: 100,
      render: (area) => (
        <Space>
          <ExpandOutlined />
          <Text>{area} m²</Text>
        </Space>
      ),
      sorter: (a, b) => a.area - b.area,
    },
    {
      title: 'Loại phòng',
      dataIndex: 'room_type',
      key: 'room_type',
      width: 120,
      render: (type) => {
        const config = typeConfig[type as keyof typeof typeConfig];
        return config ? (
          <Tag color={config.color}>{config.text}</Tag>
        ) : type;
      },
    },
    {
      title: 'Giá thuê',
      dataIndex: 'base_price',
      key: 'base_price',
      width: 150,
      render: (price) => (
        <Text strong style={{ color: '#cf1322' }}>
          {new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
          }).format(price)}
        </Text>
      ),
      sorter: (a, b) => a.base_price - b.base_price,
    },
    {
      title: 'Số người',
      key: 'occupancy',
      width: 120,
      render: (_, record) => (
        <Space>
          <TeamOutlined />
          <Text>
            {record.current_occupants || 0}/{record.max_occupants || 2}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status) => {
        const config = statusConfig[status as keyof typeof statusConfig];
        return config ? (
          <Badge
            status={config.color as any}
            text={config.text}
          />
        ) : status;
      },
    },
    {
      title: 'Tiện nghi',
      dataIndex: 'amenities',
      key: 'amenities',
      width: 200,
      render: (amenities) => {
        // Handle different amenities formats
        let amenitiesList: string[] = [];
        
        if (Array.isArray(amenities)) {
          amenitiesList = amenities;
        } else if (typeof amenities === 'string') {
          try {
            amenitiesList = JSON.parse(amenities);
          } catch {
            amenitiesList = [];
          }
        }
        
        if (amenitiesList.length === 0) {
          return <Text type="secondary">Chưa có</Text>;
        }
        
        return (
          <Space wrap>
            {amenitiesList.slice(0, 2).map((item: string, index: number) => (
              <Tag key={index} icon={<WifiOutlined />}>
                {item}
              </Tag>
            ))}
            {amenitiesList.length > 2 && (
              <Tag>+{amenitiesList.length - 2}</Tag>
            )}
          </Space>
        );
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      fixed: 'right',
      width: 150,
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
          <Tooltip title="Sửa">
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
                  key: 'status',
                  label: 'Đổi trạng thái',
                  children: [
                    {
                      key: 'available',
                      label: 'Trống',
                      onClick: () => handleUpdateStatus(record.id, 'available'),
                    },
                    {
                      key: 'occupied',
                      label: 'Đang thuê',
                      onClick: () => handleUpdateStatus(record.id, 'occupied'),
                    },
                    {
                      key: 'maintenance',
                      label: 'Bảo trì',
                      onClick: () => handleUpdateStatus(record.id, 'maintenance'),
                    },
                    {
                      key: 'reserved',
                      label: 'Đã đặt',
                      onClick: () => handleUpdateStatus(record.id, 'reserved'),
                    },
                  ],
                },
                { type: 'divider' },
                {
                  key: 'delete',
                  label: 'Xóa',
                  icon: <DeleteOutlined />,
                  danger: true,
                  disabled: record.status === 'occupied',
                  onClick: () => {
                    Modal.confirm({
                      title: 'Xác nhận xóa',
                      content: (
                        <div>
                          <p>Bạn có chắc chắn muốn xóa phòng <strong>{record.room_number}</strong>?</p>
                          {record.status === 'occupied' && (
                            <Text type="danger">
                              Phòng đang được thuê, không thể xóa!
                            </Text>
                          )}
                        </div>
                      ),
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
            <HomeOutlined /> Quản lý phòng
          </Title>
        </Col>
        <Col>
          <Space>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchRooms}
              loading={loading}
            >
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              Thêm phòng mới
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
              placeholder="Tìm kiếm theo số phòng, mô tả..."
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
              placeholder="Trạng thái"
              style={{ width: 150 }}
              size="large"
              allowClear
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Select.Option value="available">Trống</Select.Option>
              <Select.Option value="occupied">Đang thuê</Select.Option>
              <Select.Option value="maintenance">Bảo trì</Select.Option>
              <Select.Option value="reserved">Đã đặt</Select.Option>
            </Select>
          </Col>
          <Col>
            <Select
              placeholder="Tầng"
              style={{ width: 100 }}
              size="large"
              allowClear
              value={floorFilter}
              onChange={setFloorFilter}
            >
              {[1, 2, 3, 4, 5].map(floor => (
                <Select.Option key={floor} value={floor}>
                  Tầng {floor}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col>
            <Select
              placeholder="Loại phòng"
              style={{ width: 150 }}
              size="large"
              allowClear
              value={typeFilter}
              onChange={setTypeFilter}
            >
              <Select.Option value="single">Phòng đơn</Select.Option>
              <Select.Option value="double">Phòng đôi</Select.Option>
              <Select.Option value="triple">Phòng ba</Select.Option>
              <Select.Option value="studio">Studio</Select.Option>
            </Select>
          </Col>
        </Row>

        {/* Table */}
        <Table
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
            getCheckboxProps: (record) => ({
              disabled: record.status === 'occupied',
            }),
          }}
          columns={columns}
          dataSource={rooms}
          loading={loading}
          rowKey="id"
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} phòng`,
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
                description="Chưa có phòng nào"
              />
            ),
          }}
        />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={editingRoom ? 'Cập nhật thông tin phòng' : 'Thêm phòng mới'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setEditingRoom(null);
        }}
        width={700}
        confirmLoading={submitLoading}
        okText={editingRoom ? 'Cập nhật' : 'Thêm mới'}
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
                name="room_number"
                label="Số phòng"
                rules={[
                  { required: true, message: 'Vui lòng nhập số phòng!' },
                  { max: 20, message: 'Số phòng tối đa 20 ký tự!' },
                ]}
              >
                <Input 
                  placeholder="VD: P101" 
                  prefix={<HomeOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="floor"
                label="Tầng"
                rules={[
                  { required: true, message: 'Vui lòng chọn tầng!' },
                  { type: 'number', min: 0, max: 99, message: 'Tầng từ 0-99!' },
                ]}
              >
                <InputNumber 
                  min={0} 
                  max={99} 
                  style={{ width: '100%' }}
                  placeholder="VD: 1"
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="area"
                label="Diện tích (m²)"
                rules={[
                  { required: true, message: 'Vui lòng nhập diện tích!' },
                  { type: 'number', min: 1, max: 1000, message: 'Diện tích từ 1-1000 m²!' },
                ]}
              >
                <InputNumber 
                  min={1} 
                  max={1000} 
                  style={{ width: '100%' }}
                  placeholder="VD: 25"
                  addonAfter="m²"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="room_type"
                label="Loại phòng"
                rules={[{ required: true, message: 'Vui lòng chọn loại phòng!' }]}
              >
                <Select placeholder="Chọn loại phòng">
                  <Select.Option value="single">Phòng đơn</Select.Option>
                  <Select.Option value="double">Phòng đôi</Select.Option>
                  <Select.Option value="triple">Phòng ba</Select.Option>
                  <Select.Option value="studio">Studio</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="base_price"
                label="Giá thuê (VNĐ/tháng)"
                rules={[
                  { required: true, message: 'Vui lòng nhập giá thuê!' },
                  { type: 'number', min: 0, message: 'Giá thuê phải lớn hơn 0!' },
                ]}
              >
                <InputNumber
                  min={0}
                  max={100000000}
                  step={100000}
                  style={{ width: '100%' }}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  placeholder="VD: 3,500,000"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="status"
                label="Trạng thái"
                initialValue="available"
              >
                <Select>
                  <Select.Option value="available">Trống</Select.Option>
                  <Select.Option value="occupied">Đang thuê</Select.Option>
                  <Select.Option value="maintenance">Bảo trì</Select.Option>
                  <Select.Option value="reserved">Đã đặt</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="max_occupants"
                label="Số người tối đa"
                initialValue={2}
              >
                <InputNumber 
                  min={1} 
                  max={10} 
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="current_occupants"
                label="Số người hiện tại"
                initialValue={0}
              >
                <InputNumber 
                  min={0} 
                  max={10} 
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item 
            name="amenities" 
            label="Tiện nghi"
          >
            <Select 
              mode="multiple" 
              placeholder="Chọn tiện nghi"
              allowClear
            >
              <Select.Option value="Máy lạnh">Máy lạnh</Select.Option>
              <Select.Option value="Wifi">Wifi</Select.Option>
              <Select.Option value="Tủ lạnh">Tủ lạnh</Select.Option>
              <Select.Option value="Bếp">Bếp</Select.Option>
              <Select.Option value="Máy nước nóng">Máy nước nóng</Select.Option>
              <Select.Option value="Máy giặt">Máy giặt</Select.Option>
              <Select.Option value="Ban công">Ban công</Select.Option>
              <Select.Option value="Tủ quần áo">Tủ quần áo</Select.Option>
              <Select.Option value="Bàn làm việc">Bàn làm việc</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item 
            name="description" 
            label="Mô tả"
          >
            <Input.TextArea 
              rows={3} 
              placeholder="Mô tả thêm về phòng..."
              showCount
              maxLength={500}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title="Chi tiết phòng"
        placement="right"
        width={600}
        open={isDetailDrawerOpen}
        onClose={() => {
          setIsDetailDrawerOpen(false);
          setSelectedRoom(null);
        }}
      >
        {selectedRoom && (
          <div>
            {/* Room header */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Title level={3}>
                <HomeOutlined /> {selectedRoom.room_number}
              </Title>
              <Badge 
                status={statusConfig[selectedRoom.status as keyof typeof statusConfig]?.color as any} 
                text={statusConfig[selectedRoom.status as keyof typeof statusConfig]?.text} 
              />
            </div>

            {/* Basic info */}
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Số phòng" span={1}>
                <Tag color="blue">{selectedRoom.room_number}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Tầng" span={1}>
                Tầng {selectedRoom.floor}
              </Descriptions.Item>
              
              <Descriptions.Item label="Diện tích" span={1}>
                <Space>
                  <ExpandOutlined />
                  {selectedRoom.area} m²
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Loại phòng" span={1}>
                {typeConfig[selectedRoom.room_type as keyof typeof typeConfig]?.text || selectedRoom.room_type}
              </Descriptions.Item>
              
              <Descriptions.Item label="Giá thuê" span={2}>
                <Text strong style={{ color: '#cf1322', fontSize: 16 }}>
                  {new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                  }).format(selectedRoom.base_price)}
                </Text>
                <Text type="secondary"> /tháng</Text>
              </Descriptions.Item>
              
              <Descriptions.Item label="Số người tối đa" span={1}>
                <Space>
                  <TeamOutlined />
                  {selectedRoom.max_occupants || 2} người
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Số người hiện tại" span={1}>
                <Space>
                  <TeamOutlined />
                  {selectedRoom.current_occupants || 0} người
                </Space>
              </Descriptions.Item>
              
              <Descriptions.Item label="Trạng thái" span={2}>
                <Badge 
                  status={statusConfig[selectedRoom.status as keyof typeof statusConfig]?.color as any} 
                  text={statusConfig[selectedRoom.status as keyof typeof statusConfig]?.text} 
                />
              </Descriptions.Item>
            </Descriptions>

            {/* Amenities */}
            <Divider>Tiện nghi</Divider>
            <div style={{ marginBottom: 24 }}>
              {(() => {
                let amenitiesList: string[] = [];
                
                if (Array.isArray(selectedRoom.amenities)) {
                  amenitiesList = selectedRoom.amenities;
                } else if (typeof selectedRoom.amenities === 'string') {
                  try {
                    amenitiesList = JSON.parse(selectedRoom.amenities);
                  } catch {
                    amenitiesList = [];
                  }
                }
                
                if (amenitiesList.length === 0) {
                  return <Text type="secondary">Chưa có tiện nghi nào</Text>;
                }
                
                return (
                  <Space wrap>
                    {amenitiesList.map((item: string, index: number) => (
                      <Tag key={index} color="blue" icon={<WifiOutlined />}>
                        {item}
                      </Tag>
                    ))}
                  </Space>
                );
              })()}
            </div>

            {/* Description */}
            {selectedRoom.description && (
              <>
                <Divider>Mô tả</Divider>
                <Text>{selectedRoom.description}</Text>
              </>
            )}

            {/* Timestamps */}
            <Divider>Thông tin khác</Divider>
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Ngày tạo">
                {selectedRoom.created_at ? 
                  new Date(selectedRoom.created_at).toLocaleString('vi-VN') : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Cập nhật lần cuối">
                {selectedRoom.updated_at ? 
                  new Date(selectedRoom.updated_at).toLocaleString('vi-VN') : '-'}
              </Descriptions.Item>
            </Descriptions>

            {/* Actions */}
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Space>
                <Button 
                  icon={<EditOutlined />} 
                  onClick={() => {
                    setIsDetailDrawerOpen(false);
                    handleEdit(selectedRoom);
                  }}
                >
                  Chỉnh sửa
                </Button>
                <Button 
                  danger
                  icon={<DeleteOutlined />}
                  disabled={selectedRoom.status === 'occupied'}
                  onClick={() => {
                    setIsDetailDrawerOpen(false);
                    Modal.confirm({
                      title: 'Xác nhận xóa',
                      content: `Bạn có chắc chắn muốn xóa phòng ${selectedRoom.room_number}?`,
                      okText: 'Xóa',
                      cancelText: 'Hủy',
                      okButtonProps: { danger: true },
                      onOk: () => handleDelete(selectedRoom.id),
                    });
                  }}
                >
                  Xóa phòng
                </Button>
              </Space>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default RoomList;