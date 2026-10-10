# Book Marketing Hub

Dự án website quảng bá và giới thiệu sách chuyên nghiệp, tối ưu hiệu năng và SEO, tích hợp tiếp thị liên kết (affiliate marketing), quản lý khách hàng tiềm năng (leads) và tương tác sách 3D sống động.

---

## 1. Yêu cầu hệ thống

- **Node.js**: `v22.x` (LTS) trở lên (hỗ trợ Node 24)
- **Cơ sở dữ liệu**: Microsoft SQL Server 2022 Express (chạy Docker hoặc dịch vụ local trên cổng 1433)
- **Trình quản lý gói**: `npm`

---

## 2. Hướng dẫn chạy môi trường Local Development

### Bước 1: Khởi động SQL Server & tạo Database
Khởi động SQL Server trên cổng `1433` (mặc định) và bảo đảm database `BookMarketingDB` và `BookMarketingDB_Test` đã được tạo:
```sql
CREATE DATABASE BookMarketingDB COLLATE Vietnamese_100_CI_AI;
CREATE DATABASE BookMarketingDB_Test COLLATE Vietnamese_100_CI_AI;
```

### Bước 2: Thiết lập Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```
Backend lắng nghe tại: `http://127.0.0.1:5000` (Swagger tài liệu API tại `http://127.0.0.1:5000/api/docs`).

### Bước 3: Thiết lập Frontend
Mở một terminal mới:
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Frontend lắng nghe tại: `http://localhost:3000`.

---

## 3. Chạy kiểm thử Backend (E2E Test)
Chạy bộ test e2e độc lập trên database `BookMarketingDB_Test`:
```bash
cd backend
npm run test:e2e
```

---

## 4. Hướng dẫn Triển khai Production (PM2 + Nginx)
Xem chi tiết Runbook tại `TDD_Book_Marketing_Hub_v3.md` (Mục 7.3) và các tệp trong thư mục `deploy/`.
