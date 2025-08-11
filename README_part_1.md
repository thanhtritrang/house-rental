## **Các bảng chính:**

### **1. Quản lý người dùng:**
- **users**: Quản lý tài khoản với phân quyền (admin/user/tenant)
- **tenants**: Thông tin chi tiết người thuê nhà

### **2. Quản lý cơ sở vật chất:**
- **buildings**: Quản lý tòa nhà (nếu có nhiều tòa)
- **rooms**: Thông tin phòng (giá, trạng thái, tiện nghi, số người ở)

### **3. Quản lý hợp đồng:**
- **rental_contracts**: Hợp đồng thuê với thời hạn, tiền cọc, ngày thanh toán

### **4. Quản lý chi phí điện nước:**
- **utility_settings**: Cài đặt đơn giá điện, nước, internet
- **utility_readings**: Ghi chỉ số điện nước hàng tháng
- **invoices**: Hóa đơn tổng hợp các khoản phí
- **payments**: Quản lý thanh toán

### **5. Các chức năng hỗ trợ:**
- **maintenance_requests**: Yêu cầu sửa chữa/bảo trì
- **notifications**: Thông báo cho người dùng
- **expenses**: Chi phí vận hành
- **audit_logs**: Lịch sử thao tác

## **Điểm nổi bật của schema:**

1. **Tính toán tự động**: 
   - Tự động tính lượng điện/nước sử dụng từ chỉ số
   - Tự động tính tổng tiền trong hóa đơn

2. **Linh hoạt**:
   - Hỗ trợ nhiều loại phí (điện, nước, internet, parking...)
   - Có thể thêm phí phát sinh và giảm giá

3. **Kiểm soát chặt chẽ**:
   - Unique constraints tránh trùng lặp hóa đơn
   - Foreign keys đảm bảo tính toàn vẹn dữ liệu
   - Audit logs theo dõi mọi thao tác

4. **Hiệu suất**:
   - Indexes cho các trường hay query
   - Views cho báo cáo nhanh

5. **Bảo mật**:
   - Password hash cho mật khẩu
   - Phân quyền rõ ràng

## **Cách sử dụng:**

1. **Khởi tạo**: Chạy script SQL trên MySQL/MariaDB
2. **Cấu hình giá điện nước**: Thêm vào bảng utility_settings
3. **Quy trình hàng tháng**:
   - Nhập chỉ số điện nước vào utility_readings
   - Tạo invoices cho từng phòng
   - Ghi nhận payments khi khách thanh toán
