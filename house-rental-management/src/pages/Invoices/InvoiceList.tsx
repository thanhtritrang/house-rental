// // src/pages/Invoices/InvoiceList.tsx
// import React from 'react';
// import { Card, Table, Button, Typography, Row, Col, Tag } from 'antd';
// import { PlusOutlined, FileTextOutlined } from '@ant-design/icons';

// const { Title } = Typography;

// const InvoiceList: React.FC = () => {
//   const columns = [
//     {
//       title: 'Mã hóa đơn',
//       dataIndex: 'invoiceNumber',
//       key: 'invoiceNumber',
//     },
//     {
//       title: 'Phòng',
//       dataIndex: 'room',
//       key: 'room',
//       render: (room: string) => <Tag color="blue">{room}</Tag>,
//     },
//     {
//       title: 'Tháng/Năm',
//       dataIndex: 'period',
//       key: 'period',
//     },
//     {
//       title: 'Tổng tiền',
//       dataIndex: 'totalAmount',
//       key: 'totalAmount',
//       render: (amount: number) =>
//         new Intl.NumberFormat('vi-VN', {
//           style: 'currency',
//           currency: 'VND',
//         }).format(amount),
//     },
//     {
//       title: 'Trạng thái',
//       dataIndex: 'status',
//       key: 'status',
//       render: (status: string) => {
//         const color = status === 'paid' ? 'green' : status === 'pending' ? 'orange' : 'red';
//         const text = status === 'paid' ? 'Đã thanh toán' : status === 'pending' ? 'Chờ thanh toán' : 'Quá hạn';
//         return <Tag color={color}>{text}</Tag>;
//       },
//     },
//   ];

//   const data = [
//     {
//       key: '1',
//       invoiceNumber: 'HD202401001',
//       room: 'P101',
//       period: '01/2024',
//       totalAmount: 4200000,
//       status: 'paid',
//     },
//   ];

//   return (
//     <div>
//       <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
//         <Col>
//           <Title level={2} style={{ margin: 0 }}>
//             <FileTextOutlined /> Quản lý hóa đơn
//           </Title>
//         </Col>
//         <Col>
//           <Button type="primary" icon={<PlusOutlined />}>
//             Tạo hóa đơn
//           </Button>
//         </Col>
//       </Row>
//       <Card>
//         <Table columns={columns} dataSource={data} />
//       </Card>
//     </div>
//   );
// };

// export default InvoiceList;


// src/pages/Invoices/InvoiceList.tsx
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
  Drawer,
  Descriptions,
  Empty,
  Alert,
  Statistic,
  Divider,
  Timeline,
  List,
  Avatar,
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
  MailOutlined,
  ThunderboltOutlined,
  ApiOutlined,
  WifiOutlined,
  CarOutlined,
  ClearOutlined,
  CalculatorOutlined,
  FilePdfOutlined,
  CreditCardOutlined,
  WalletOutlined,
  BankOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { invoiceService } from '@/services/invoiceService';
import { contractService } from '@/services/contractService';
import { roomService } from '@/services/roomService';
import { tenantService } from '@/services/tenantService';
import { useDebounce } from '@/hooks/useDebounce';
import { Invoice, Payment, InvoiceStatus } from '@/types/invoice.types';
import { RentalContract, Tenant, Room } from '@/types';

const { Title, Text } = Typography;
const { Search } = Input;
const { RangePicker } = DatePicker;
const { confirm } = Modal;

const InvoiceList: React.FC = () => {
  // State management
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [contracts, setContracts] = useState<RentalContract[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [form] = Form.useForm();
  const [paymentForm] = Form.useForm();
  
  // Filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [monthFilter, setMonthFilter] = useState<number | undefined>();
  const [yearFilter, setYearFilter] = useState<number>(dayjs().year());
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
    pending: 0,
    paid: 0,
    overdue: 0,
    totalAmount: 0,
    paidAmount: 0,
    pendingAmount: 0,
  });

  const debouncedSearchText = useDebounce(searchText, 500);

  // Load data when filters change
  useEffect(() => {
    fetchInvoices();
  }, [debouncedSearchText, statusFilter, monthFilter, yearFilter, dateRange, pagination.current, pagination.pageSize]);

  // Load initial data
  useEffect(() => {
    fetchContracts();
    fetchRooms();
    fetchTenants();
  }, []);

  // Fetch invoices
  const fetchInvoices = async () => {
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
      
      if (monthFilter) {
        params.month = monthFilter;
      }
      
      if (yearFilter) {
        params.year = yearFilter;
      }
      
      if (dateRange && dateRange[0] && dateRange[1]) {
        params.from_date = dateRange[0].format('YYYY-MM-DD');
        params.to_date = dateRange[1].format('YYYY-MM-DD');
      }
      
      const response = await invoiceService.getAllInvoices(params);
      
      if (response) {
        if (response.data && Array.isArray(response.data)) {
          setInvoices(response.data);
        } else if (Array.isArray(response)) {
          setInvoices(response);
        } else {
          setInvoices([]);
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
      console.error('Failed to fetch invoices:', error);
      message.error('Không thể tải danh sách hóa đơn');
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch contracts for dropdown
  const fetchContracts = async () => {
    try {
      const response = await contractService.getAllContracts({ status: 'active' });
      if (response.data) {
        setContracts(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch contracts:', error);
    }
  };

  // Fetch rooms
  const fetchRooms = async () => {
    try {
      const response = await roomService.getAllRooms();
      if (response.data) {
        setRooms(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
    }
  };

  // Fetch tenants
  const fetchTenants = async () => {
    try {
      const response = await tenantService.getAllTenants();
      if (response.data) {
        setTenants(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch tenants:', error);
    }
  };

  // Handle create invoice
  const handleCreate = () => {
    setEditingInvoice(null);
    form.resetFields();
    
    const currentMonth = dayjs().month() + 1;
    const currentYear = dayjs().year();
    
    form.setFieldsValue({
      month: currentMonth,
      year: currentYear,
      invoice_date: dayjs(),
      due_date: dayjs().add(5, 'days'),
      internet_charge: 100000,
      parking_charge: 50000,
      cleaning_charge: 30000,
    });
    
    setIsModalOpen(true);
  };

  // Handle edit invoice
  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    form.setFieldsValue({
      ...invoice,
      invoice_date: invoice.invoice_date ? dayjs(invoice.invoice_date) : null,
      due_date: invoice.due_date ? dayjs(invoice.due_date) : null,
    });
    setIsModalOpen(true);
  };

  // Handle view detail
  const handleViewDetail = async (invoice: Invoice) => {
    try {
      const freshData = await invoiceService.getInvoiceById(invoice.id);
      setSelectedInvoice(freshData);
    } catch (error) {
      setSelectedInvoice(invoice);
    }
    setIsDetailDrawerOpen(true);
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    try {
      await invoiceService.deleteInvoice(id);
      message.success('Xóa hóa đơn thành công');
      fetchInvoices();
    } catch (error: any) {
      console.error('Failed to delete invoice:', error);
      message.error('Không thể xóa hóa đơn');
    }
  };

  // Handle form submit
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitLoading(true);
      
      // Format dates
      const submitData: any = {
        ...values,
        invoice_date: values.invoice_date.format('YYYY-MM-DD'),
        due_date: values.due_date.format('YYYY-MM-DD'),
      };
      
      // Generate invoice number if not provided
      if (!submitData.invoice_number && !editingInvoice) {
        const month = String(values.month).padStart(2, '0');
        const year = values.year;
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        submitData.invoice_number = `INV${year}${month}${random}`;
      }
      
      if (editingInvoice) {
        await invoiceService.updateInvoice(editingInvoice.id, submitData);
        message.success('Cập nhật hóa đơn thành công');
      } else {
        await invoiceService.createInvoice(submitData);
        message.success('Tạo hóa đơn thành công');
      }
      
      setIsModalOpen(false);
      form.resetFields();
      fetchInvoices();
    } catch (error: any) {
      console.error('Failed to save invoice:', error);
      message.error('Không thể lưu hóa đơn');
    } finally {
      setSubmitLoading(false);
    }
  };

  // Handle status update
  const handleStatusUpdate = async (id: number, status: string) => {
    try {
      await invoiceService.updateInvoiceStatus(id, status);
      message.success('Cập nhật trạng thái thành công');
      fetchInvoices();
    } catch (error) {
      message.error('Không thể cập nhật trạng thái');
    }
  };

  // Handle add payment
  const handleAddPayment = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    paymentForm.resetFields();
    paymentForm.setFieldsValue({
      amount: invoice.total_amount,
      payment_date: dayjs(),
      payment_method: 'cash',
    });
    setIsPaymentModalOpen(true);
  };

  // Handle payment submit
  const handlePaymentSubmit = async () => {
    try {
      const values = await paymentForm.validateFields();
      
      const paymentData = {
        ...values,
        payment_date: values.payment_date.format('YYYY-MM-DD HH:mm:ss'),
      };
      
      await invoiceService.addPayment(selectedInvoice!.id, paymentData);
      
      // Update invoice status to paid if full payment
      if (values.amount >= selectedInvoice!.total_amount) {
        await handleStatusUpdate(selectedInvoice!.id, 'paid');
      } else {
        await handleStatusUpdate(selectedInvoice!.id, 'partial');
      }
      
      message.success('Thanh toán thành công');
      setIsPaymentModalOpen(false);
      paymentForm.resetFields();
      fetchInvoices();
    } catch (error) {
      message.error('Không thể xử lý thanh toán');
    }
  };

  // Handle generate monthly invoices
  const handleGenerateMonthly = () => {
    confirm({
      title: 'Tạo hóa đơn hàng tháng',
      content: (
        <div>
          <p>Tạo hóa đơn cho tháng {dayjs().month() + 1}/{dayjs().year()}?</p>
          <Alert
            message="Lưu ý"
            description="Hệ thống sẽ tự động tạo hóa đơn cho tất cả hợp đồng đang hiệu lực."
            type="info"
            showIcon
          />
        </div>
      ),
      okText: 'Tạo hóa đơn',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          const result = await invoiceService.generateMonthlyInvoices(
            dayjs().month() + 1,
            dayjs().year()
          );
          message.success(`Đã tạo ${result.count || 0} hóa đơn`);
          fetchInvoices();
        } catch (error) {
          message.error('Không thể tạo hóa đơn hàng tháng');
        }
      },
    });
  };

  // Handle export PDF
  const handleExportPDF = async (invoice: Invoice) => {
    try {
      const blob = await invoiceService.exportToPDF(invoice.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${invoice.invoice_number}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      message.success('Đã tải xuống hóa đơn');
    } catch (error) {
      message.error('Không thể xuất PDF');
    }
  };

  // Handle send email
  const handleSendEmail = async (invoice: Invoice) => {
    confirm({
      title: 'Gửi hóa đơn qua email',
      content: `Gửi hóa đơn ${invoice.invoice_number} đến ${invoice.tenant?.email || 'email người thuê'}?`,
      okText: 'Gửi',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await invoiceService.sendInvoiceEmail(invoice.id);
          message.success('Đã gửi email thành công');
        } catch (error) {
          message.error('Không thể gửi email');
        }
      },
    });
  };

  // Handle contract change in form
  const handleContractChange = (contractId: number) => {
    const contract = contracts.find(c => c.id === contractId);
    if (contract) {
      form.setFieldsValue({
        room_id: contract.room_id,
        tenant_id: contract.tenant_id,
        room_charge: contract.monthly_rent,
      });
    }
  };

  // Calculate total when charges change
  const calculateTotal = () => {
    const values = form.getFieldsValue();
    const total = (values.room_charge || 0) +
                  (values.electricity_charge || 0) +
                  (values.water_charge || 0) +
                  (values.internet_charge || 0) +
                  (values.parking_charge || 0) +
                  (values.cleaning_charge || 0) +
                  (values.other_charges || 0) +
                  (values.late_fee || 0) -
                  (values.discount || 0);
    return total;
  };

  // Status configuration
  const statusConfig = {
    pending: { color: 'processing', text: 'Chờ thanh toán', icon: <ClockCircleOutlined /> },
    paid: { color: 'success', text: 'Đã thanh toán', icon: <CheckCircleOutlined /> },
    partial: { color: 'warning', text: 'Thanh toán một phần', icon: <ExclamationCircleOutlined /> },
    overdue: { color: 'error', text: 'Quá hạn', icon: <CloseCircleOutlined /> },
    cancelled: { color: 'default', text: 'Đã hủy', icon: <CloseCircleOutlined /> },
  };

  // Table columns
  const columns: ColumnsType<Invoice> = [
    {
      title: 'Số hóa đơn',
      dataIndex: 'invoice_number',
      key: 'invoice_number',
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
      title: 'Phòng',
      key: 'room',
      width: 100,
      render: (_, record) => (
        <Tag color="blue" icon={<HomeOutlined />}>
          {record.room?.room_number || `P${record.room_id}`}
        </Tag>
      ),
    },
    {
      title: 'Người thuê',
      key: 'tenant',
      width: 180,
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} size="small" />
          <div>
            <div>{record.tenant?.full_name || 'N/A'}</div>
            <Text type="secondary" style={{ fontSize: 11 }}>
              {record.tenant?.phone || ''}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Tháng/Năm',
      key: 'period',
      width: 100,
      render: (_, record) => (
        <Tag color="orange">
          {String(record.month).padStart(2, '0')}/{record.year}
        </Tag>
      ),
      sorter: (a, b) => {
        const dateA = a.year * 100 + a.month;
        const dateB = b.year * 100 + b.month;
        return dateA - dateB;
      },
    },
    {
      title: 'Ngày lập',
      dataIndex: 'invoice_date',
      key: 'invoice_date',
      width: 110,
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: 'Hạn thanh toán',
      dataIndex: 'due_date',
      key: 'due_date',
      width: 120,
      render: (date: string) => {
        const dueDate = dayjs(date);
        const isOverdue = dueDate.isBefore(dayjs()) && true;
        return (
          <Text type={isOverdue ? 'danger' : undefined}>
            {dueDate.format('DD/MM/YYYY')}
          </Text>
        );
      },
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'total_amount',
      key: 'total_amount',
      width: 130,
      render: (amount: number) => (
        <Text strong style={{ color: '#cf1322' }}>
          {new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
          }).format(amount)}
        </Text>
      ),
      sorter: (a, b) => a.total_amount - b.total_amount,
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
          <Tooltip title="Sửa">
            <Button 
              type="text" 
              size="small"
              icon={<EditOutlined />} 
              onClick={() => handleEdit(record)}
              disabled={record.status === 'paid' || record.status === 'cancelled'}
            />
          </Tooltip>
          <Dropdown
            menu={{
              items: [
                {
                  key: 'payment',
                  label: 'Thanh toán',
                  icon: <DollarOutlined />,
                  disabled: record.status === 'paid' || record.status === 'cancelled',
                  onClick: () => handleAddPayment(record),
                },
                {
                  key: 'print',
                  label: 'In hóa đơn',
                  icon: <PrinterOutlined />,
                },
                {
                  key: 'pdf',
                  label: 'Xuất PDF',
                  icon: <FilePdfOutlined />,
                  onClick: () => handleExportPDF(record),
                },
                {
                  key: 'email',
                  label: 'Gửi email',
                  icon: <MailOutlined />,
                  onClick: () => handleSendEmail(record),
                },
                { type: 'divider' },
                {
                  key: 'status',
                  label: 'Đổi trạng thái',
                  children: [
                    {
                      key: 'pending',
                      label: 'Chờ thanh toán',
                      onClick: () => handleStatusUpdate(record.id, 'pending'),
                    },
                    {
                      key: 'paid',
                      label: 'Đã thanh toán',
                      onClick: () => handleStatusUpdate(record.id, 'paid'),
                    },
                    {
                      key: 'overdue',
                      label: 'Quá hạn',
                      onClick: () => handleStatusUpdate(record.id, 'overdue'),
                    },
                    {
                      key: 'cancelled',
                      label: 'Hủy',
                      onClick: () => handleStatusUpdate(record.id, 'cancelled'),
                    },
                  ],
                },
                { type: 'divider' },
                {
                  key: 'delete',
                  label: 'Xóa',
                  icon: <DeleteOutlined />,
                  danger: true,
                  disabled: record.status === 'paid',
                  onClick: () => {
                    confirm({
                      title: 'Xác nhận xóa',
                      content: `Bạn có chắc chắn muốn xóa hóa đơn ${record.invoice_number}?`,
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
            <FileTextOutlined /> Quản lý hóa đơn
          </Title>
        </Col>
        <Col>
          <Space>
            <Button 
              icon={<CalculatorOutlined />}
              onClick={handleGenerateMonthly}
            >
              Tạo HĐ tháng này
            </Button>
            <Button 
              icon={<ReloadOutlined />} 
              onClick={fetchInvoices}
              loading={loading}
            >
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              Tạo hóa đơn
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Statistics */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={4}>
          <Card>
            <Statistic
              title="Tổng hóa đơn"
              value={statistics.total}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col span={5}>
          <Card>
            <Statistic
              title="Chờ thanh toán"
              value={statistics.pending}
              valueStyle={{ color: '#1890ff' }}
              prefix={<ClockCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={5}>
          <Card>
            <Statistic
              title="Đã thanh toán"
              value={statistics.paid}
              valueStyle={{ color: '#3f8600' }}
              prefix={<CheckCircleOutlined />}
            />
          </Card>
        </Col>
        <Col span={5}>
          <Card>
            <Statistic
              title="Tổng tiền chờ thu"
              value={statistics.pendingAmount}
              valueStyle={{ color: '#cf1322' }}
              prefix="₫"
              formatter={(value) => 
                new Intl.NumberFormat('vi-VN').format(value as number)
              }
            />
          </Card>
        </Col>
        <Col span={5}>
          <Card>
            <Statistic
              title="Đã thu"
              value={statistics.paidAmount}
              valueStyle={{ color: '#3f8600' }}
              prefix="₫"
              formatter={(value) => 
                new Intl.NumberFormat('vi-VN').format(value as number)
              }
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
              placeholder="Tìm kiếm theo số hóa đơn, người thuê, phòng..."
              allowClear
              enterButton={<SearchOutlined />}
              size="large"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </Col>
          <Col>
            <Select
              placeholder="Trạng thái"
              style={{ width: 160 }}
              size="large"
              allowClear
              value={statusFilter}
              onChange={setStatusFilter}
            >
              <Select.Option value="pending">Chờ thanh toán</Select.Option>
              <Select.Option value="paid">Đã thanh toán</Select.Option>
              <Select.Option value="partial">Thanh toán một phần</Select.Option>
              <Select.Option value="overdue">Quá hạn</Select.Option>
              <Select.Option value="cancelled">Đã hủy</Select.Option>
            </Select>
          </Col>
          <Col>
            <Select
              placeholder="Tháng"
              style={{ width: 100 }}
              size="large"
              allowClear
              value={monthFilter}
              onChange={setMonthFilter}
            >
              {[...Array(12)].map((_, i) => (
                <Select.Option key={i + 1} value={i + 1}>
                  Tháng {i + 1}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col>
            <DatePicker
              picker="year"
              size="large"
              value={yearFilter ? dayjs().year(yearFilter) : undefined}
              onChange={(date) => setYearFilter(date ? date.year() : dayjs().year())}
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
          dataSource={invoices}
          loading={loading}
          rowKey="id"
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} hóa đơn`,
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
                description="Chưa có hóa đơn nào"
              />
            ),
          }}
        />
      </Card>

      {/* Add/Edit Invoice Modal */}
      <Modal
        title={editingInvoice ? 'Cập nhật hóa đơn' : 'Tạo hóa đơn mới'}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
          setEditingInvoice(null);
        }}
        width={900}
        confirmLoading={submitLoading}
        okText={editingInvoice ? 'Cập nhật' : 'Tạo mới'}
        cancelText="Hủy"
      >
        <Form 
          form={form} 
          layout="vertical"
          requiredMark="optional"
          onValuesChange={() => {
            // Auto calculate total
            const total = calculateTotal();
            // You can display total somewhere in the form
          }}
        >
          {/* Basic Info */}
          <Divider orientation="left">Thông tin cơ bản</Divider>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="invoice_number"
                label="Số hóa đơn"
                tooltip="Để trống để tự động tạo"
              >
                <Input 
                  placeholder="Auto generate" 
                  prefix={<FileTextOutlined />}
                  disabled={!!editingInvoice}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="month"
                label="Tháng"
                rules={[{ required: true, message: 'Chọn tháng!' }]}
              >
                <Select placeholder="Chọn tháng">
                  {[...Array(12)].map((_, i) => (
                    <Select.Option key={i + 1} value={i + 1}>
                      Tháng {i + 1}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="year"
                label="Năm"
                rules={[{ required: true, message: 'Chọn năm!' }]}
              >
                <DatePicker 
                  picker="year"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="contract_id"
                label="Hợp đồng"
                rules={[{ required: true, message: 'Chọn hợp đồng!' }]}
              >
                <Select
                  placeholder="Chọn hợp đồng"
                  onChange={handleContractChange}
                  showSearch
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={contracts.map(contract => ({
                    value: contract.id,
                    label: `${contract.contract_number} - ${contract.tenant?.full_name}`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="room_id"
                label="Phòng"
                rules={[{ required: true, message: 'Chọn phòng!' }]}
              >
                <Select
                  placeholder="Chọn phòng"
                  disabled
                  options={rooms.map(room => ({
                    value: room.id,
                    label: room.room_number,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="tenant_id"
                label="Người thuê"
                rules={[{ required: true, message: 'Chọn người thuê!' }]}
              >
                <Select
                  placeholder="Chọn người thuê"
                  disabled
                  options={tenants.map(tenant => ({
                    value: tenant.id,
                    label: tenant.full_name,
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="invoice_date"
                label="Ngày lập"
                rules={[{ required: true, message: 'Chọn ngày lập!' }]}
              >
                <DatePicker 
                  style={{ width: '100%' }}
                  format="DD/MM/YYYY"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="due_date"
                label="Hạn thanh toán"
                rules={[{ required: true, message: 'Chọn hạn thanh toán!' }]}
              >
                <DatePicker 
                  style={{ width: '100%' }}
                  format="DD/MM/YYYY"
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Charges */}
          <Divider orientation="left">Chi tiết các khoản phí</Divider>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="room_charge"
                label="Tiền phòng"
                rules={[{ required: true, message: 'Nhập tiền phòng!' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  prefix={<HomeOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="electricity_charge"
                label="Tiền điện"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  prefix={<ThunderboltOutlined />}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="water_charge"
                label="Tiền nước"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  prefix={<ApiOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="internet_charge"
                label="Tiền Internet"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  prefix={<WifiOutlined />}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="parking_charge"
                label="Phí gửi xe"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  prefix={<CarOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="cleaning_charge"
                label="Phí vệ sinh"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  prefix={<ClearOutlined />}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="other_charges"
                label="Phí khác"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="late_fee"
                label="Phí trễ hạn"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="discount"
                label="Giảm giá"
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="Tổng cộng">
                <Text strong style={{ fontSize: 18, color: '#cf1322' }}>
                  {new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND',
                  }).format(calculateTotal())}
                </Text>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="other_charges_description"
            label="Mô tả phí khác"
          >
            <Input.TextArea 
              rows={2} 
              placeholder="Mô tả các khoản phí khác..."
            />
          </Form.Item>

          <Form.Item
            name="notes"
            label="Ghi chú"
          >
            <Input.TextArea 
              rows={2} 
              placeholder="Ghi chú thêm..."
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Payment Modal */}
      <Modal
        title="Thanh toán hóa đơn"
        open={isPaymentModalOpen}
        onOk={handlePaymentSubmit}
        onCancel={() => {
          setIsPaymentModalOpen(false);
          paymentForm.resetFields();
        }}
        okText="Xác nhận thanh toán"
        cancelText="Hủy"
      >
        {selectedInvoice && (
          <>
            <Alert
              message={`Hóa đơn: ${selectedInvoice.invoice_number}`}
              description={`Tổng tiền: ${new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
              }).format(selectedInvoice.total_amount)}`}
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Form
              form={paymentForm}
              layout="vertical"
            >
              <Form.Item
                name="amount"
                label="Số tiền thanh toán"
                rules={[
                  { required: true, message: 'Nhập số tiền!' },
                  { type: 'number', min: 0, message: 'Số tiền phải lớn hơn 0!' },
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  max={selectedInvoice.total_amount}
                  formatter={(value) =>
                    `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
                  }
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  prefix={<DollarOutlined />}
                />
              </Form.Item>
              <Form.Item
                name="payment_method"
                label="Phương thức thanh toán"
                rules={[{ required: true, message: 'Chọn phương thức!' }]}
              >
                <Select>
                  <Select.Option value="cash">
                    <Space>
                      <DollarOutlined />
                      Tiền mặt
                    </Space>
                  </Select.Option>
                  <Select.Option value="bank_transfer">
                    <Space>
                      <BankOutlined />
                      Chuyển khoản
                    </Space>
                  </Select.Option>
                  <Select.Option value="credit_card">
                    <Space>
                      <CreditCardOutlined />
                      Thẻ tín dụng
                    </Space>
                  </Select.Option>
                  <Select.Option value="e_wallet">
                    <Space>
                      <WalletOutlined />
                      Ví điện tử
                    </Space>
                  </Select.Option>
                </Select>
              </Form.Item>
              <Form.Item
                name="transaction_id"
                label="Mã giao dịch"
              >
                <Input placeholder="VD: VCB123456789" />
              </Form.Item>
              <Form.Item
                name="payment_date"
                label="Ngày thanh toán"
                rules={[{ required: true, message: 'Chọn ngày!' }]}
              >
                <DatePicker 
                  style={{ width: '100%' }}
                  showTime
                  format="DD/MM/YYYY HH:mm"
                />
              </Form.Item>
              <Form.Item
                name="notes"
                label="Ghi chú"
              >
                <Input.TextArea rows={2} />
              </Form.Item>
            </Form>
          </>
        )}
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title="Chi tiết hóa đơn"
        placement="right"
        width={700}
        open={isDetailDrawerOpen}
        onClose={() => {
          setIsDetailDrawerOpen(false);
          setSelectedInvoice(null);
        }}
        extra={
          <Space>
            <Button icon={<PrinterOutlined />}>In</Button>
            <Button icon={<FilePdfOutlined />}>Xuất PDF</Button>
            <Button icon={<MailOutlined />}>Gửi email</Button>
          </Space>
        }
      >
        {selectedInvoice && (
          <div>
            {/* Invoice header */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Title level={4}>HÓA ĐƠN TIỀN NHÀ</Title>
              <Text strong>{selectedInvoice.invoice_number}</Text>
            </div>

            {/* Status */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Badge 
                status={statusConfig[selectedInvoice.status as keyof typeof statusConfig]?.color as any} 
                text={
                  <Space>
                    {statusConfig[selectedInvoice.status as keyof typeof statusConfig]?.icon}
                    <Text strong style={{ fontSize: 16 }}>
                      {statusConfig[selectedInvoice.status as keyof typeof statusConfig]?.text}
                    </Text>
                  </Space>
                } 
              />
            </div>

            {/* Basic info */}
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Người thuê" span={2}>
                <Space>
                  <Avatar icon={<UserOutlined />} size="small" />
                  {selectedInvoice.tenant?.full_name || 'N/A'}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Phòng">
                <Tag color="blue">
                  {selectedInvoice.room?.room_number || `P${selectedInvoice.room_id}`}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Tháng/Năm">
                <Tag color="orange">
                  {String(selectedInvoice.month).padStart(2, '0')}/{selectedInvoice.year}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Ngày lập">
                {dayjs(selectedInvoice.invoice_date).format('DD/MM/YYYY')}
              </Descriptions.Item>
              <Descriptions.Item label="Hạn thanh toán">
                <Text type={
                  dayjs(selectedInvoice.due_date).isBefore(dayjs()) ? 'danger' : undefined
                }>
                  {dayjs(selectedInvoice.due_date).format('DD/MM/YYYY')}
                </Text>
              </Descriptions.Item>
            </Descriptions>

            {/* Charges breakdown */}
            <Divider>Chi tiết các khoản phí</Divider>
            <List
              size="small"
              dataSource={[
                { label: 'Tiền phòng', value: selectedInvoice.room_charge, icon: <HomeOutlined /> },
                { label: 'Tiền điện', value: selectedInvoice.electricity_charge, icon: <ThunderboltOutlined /> },
                { label: 'Tiền nước', value: selectedInvoice.water_charge, icon: <ApiOutlined /> },
                { label: 'Tiền Internet', value: selectedInvoice.internet_charge, icon: <WifiOutlined /> },
                { label: 'Phí gửi xe', value: selectedInvoice.parking_charge, icon: <CarOutlined /> },
                { label: 'Phí vệ sinh', value: selectedInvoice.cleaning_charge, icon: <ClearOutlined /> },
                { label: 'Phí khác', value: selectedInvoice.other_charges, icon: <DollarOutlined /> },
                { label: 'Phí trễ hạn', value: selectedInvoice.late_fee, icon: <ExclamationCircleOutlined /> },
                { label: 'Giảm giá', value: -selectedInvoice.discount, icon: <DollarOutlined /> },
              ].filter(item => item.value !== 0)}
              renderItem={item => (
                <List.Item>
                  <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <Space>
                      {item.icon}
                      <Text>{item.label}</Text>
                    </Space>
                    <Text strong style={{ color: item.value < 0 ? '#3f8600' : undefined }}>
                      {new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND',
                      }).format(Math.abs(item.value))}
                    </Text>
                  </Space>
                </List.Item>
              )}
            />

            {selectedInvoice.other_charges_description && (
              <div style={{ marginTop: 8 }}>
                <Text type="secondary">
                  Mô tả phí khác: {selectedInvoice.other_charges_description}
                </Text>
              </div>
            )}

            {/* Total */}
            <Divider />
            <div style={{ textAlign: 'right' }}>
              <Title level={4} style={{ color: '#cf1322' }}>
                Tổng cộng: {new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND',
                }).format(selectedInvoice.total_amount)}
              </Title>
            </div>

            {/* Payment history */}
            {selectedInvoice.payments && selectedInvoice.payments.length > 0 && (
              <>
                <Divider>Lịch sử thanh toán</Divider>
                <Timeline
                  items={selectedInvoice.payments.map(payment => ({
                    children: (
                      <div>
                        <Text strong>
                          {new Intl.NumberFormat('vi-VN', {
                            style: 'currency',
                            currency: 'VND',
                          }).format(payment.amount)}
                        </Text>
                        <br />
                        <Text type="secondary">
                          {dayjs(payment.payment_date).format('DD/MM/YYYY HH:mm')} - {payment.payment_method}
                        </Text>
                        {payment.transaction_id && (
                          <>
                            <br />
                            <Text type="secondary">Mã GD: {payment.transaction_id}</Text>
                          </>
                        )}
                      </div>
                    ),
                  }))}
                />
              </>
            )}

            {/* Notes */}
            {selectedInvoice.notes && (
              <>
                <Divider>Ghi chú</Divider>
                <Text>{selectedInvoice.notes}</Text>
              </>
            )}

            {/* Actions */}
            <div style={{ marginTop: 24, textAlign: 'center' }}>
              <Space>
                {selectedInvoice.status !== 'paid' && selectedInvoice.status !== 'cancelled' && (
                  <>
                    <Button 
                      type="primary"
                      icon={<DollarOutlined />} 
                      onClick={() => {
                        setIsDetailDrawerOpen(false);
                        handleAddPayment(selectedInvoice);
                      }}
                    >
                      Thanh toán
                    </Button>
                    <Button 
                      icon={<EditOutlined />} 
                      onClick={() => {
                        setIsDetailDrawerOpen(false);
                        handleEdit(selectedInvoice);
                      }}
                    >
                      Chỉnh sửa
                    </Button>
                  </>
                )}
                <Button 
                  icon={<FilePdfOutlined />}
                  onClick={() => handleExportPDF(selectedInvoice)}
                >
                  Xuất PDF
                </Button>
              </Space>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default InvoiceList;