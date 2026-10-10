# TÀI LIỆU THIẾT KẾ KỸ THUẬT — Book Marketing Hub

**Phiên bản:** 3.0 (bản dành cho AI thực thi: Antigravity viết code, Hermes agent triển khai)
**Hạ tầng:** AWS EC2 `c7i-flex.large` (x86_64, 2 vCPU, 4 GiB RAM), region `ap-southeast-2` (Sydney)
**Nguyên tắc:** tài liệu này là *nguồn sự thật duy nhất*. Không có chỗ nào "A hoặc B". Mọi lựa chọn đã được chốt.

---

## 0. QUY TẮC LÀM VIỆC CHO AI AGENT

1. Mục có chữ **CHỐT** không được thay thế công nghệ. Chỗ chưa rõ: chọn phương án đơn giản nhất, ghi quyết định vào `DECISIONS.md` ở gốc repo, không dừng lại hỏi nếu không bị chặn.
2. Làm theo thứ tự phase ở **Mục 10**. Hết mỗi phase phải chạy phần **Nghiệm thu** và báo cáo kết quả (output lệnh thật, không tóm tắt chung chung).
3. Không thêm thư viện ngoài danh sách ở Mục 1 trừ khi bắt buộc; nếu thêm, ghi lý do vào `DECISIONS.md`.
4. Luôn commit `package-lock.json`, cài bằng `npm ci`. Pin phiên bản major như Mục 1 (đặc biệt: **Prisma 6, Next.js 15, R3F 9**).
5. Trên môi trường production, **cấm** chạy các lệnh sau khi chưa chạy `deploy/scripts/backup-db.sh` thành công ngay trước đó: `prisma migrate reset`, `prisma db push`, `DROP DATABASE`, xóa Docker volume `mssql_data`, `docker rm -v sqlserver`.
6. Bí mật (mật khẩu DB, JWT secret, mật khẩu admin...) chỉ nằm trong file `.env` (đã `.gitignore`). Không hard-code, không commit. Agent triển khai được phép tự sinh và biết các giá trị này; khi xong phải ghi vào `/home/ubuntu/book-marketing-credentials.txt` (`chmod 600`) và in cho chủ dự án một lần.
7. Mỗi bước triển khai phải **idempotent** (chạy lại không hỏng) và có lệnh **Verify**. Báo cáo output của Verify.
8. Ngôn ngữ giao diện: tiếng Việt. Tên biến, tên bảng, commit message, comment code: tiếng Anh.
9. Chỉ có 2 môi trường: `dev` (máy local) và `prod` (EC2). Chỉ có nhánh `main`.

---

## 1. QUYẾT ĐỊNH KỸ THUẬT (CHỐT)

| Lớp | Công nghệ | Ghi chú |
|---|---|---|
| Runtime | **Node.js 22 LTS** | Node 20 đã hết hỗ trợ, không dùng |
| Frontend | **Next.js 15.x** (App Router) + TypeScript + React 19 | Pin 15.x, **không** nâng lên 16 |
| UI | Tailwind CSS v4 + shadcn/ui + `next-themes` | Dark/Light mode, mặc định theo hệ thống |
| Animation | `framer-motion` ^12, `lenis` (dùng `lenis/react`) | Lenis chỉ cho khu vực public |
| 3D | `three`, `@react-three/fiber` **^9**, `@react-three/drei` **^10** | R3F v8 không chạy với React 19 |
| Carousel | `embla-carousel-react` | Bỏ Swiper (một thư viện là đủ) |
| Form | `react-hook-form` + `zod` | |
| Admin data | `@tanstack/react-query` | |
| Editor bài viết | TipTap (`@tiptap/react`, `@tiptap/starter-kit`) | Lưu HTML, backend sanitize |
| Backend | **NestJS** (bản stable mới nhất) + Express adapter, **chỉ REST** | Không GraphQL |
| ORM | **Prisma 6.x** (`prisma@^6`, `@prisma/client@^6`), provider `sqlserver` | **Không dùng Prisma 7**, không TypeORM |
| Database | **SQL Server 2022 Express** chạy Docker trên EC2 | Set `MSSQL_PID=Express` |
| Auth | JWT trong HttpOnly cookie + RBAC, `bcryptjs` (cost 12) | |
| Validate | `class-validator`, `class-transformer` | |
| Bảo vệ cơ bản | `helmet`, `@nestjs/throttler`, `cookie-parser`, `sanitize-html` | Xem Mục 5.2 |
| Ảnh | `sharp` (resize + chuyển WebP khi upload) | |
| Media storage | **AWS S3** (upload từ backend, quyền qua IAM Role của EC2) | Dev dùng driver `local` |
| Process / Proxy | PM2 + Nginx + Certbot | |
| Tracking affiliate | Endpoint redirect `GET /go/:linkId` + bảng `ClickEvent` | Không dùng POST tracking |
| API docs | `@nestjs/swagger` tại `/api/docs` | **Chỉ bật khi `NODE_ENV !== 'production'`** |

**Đã loại bỏ so với bản 2.0:** GraphQL, TypeORM, Express thuần, Cloudinary, Swiper, thuật ngữ "Headless", cột `Books.click_count`, `prisma db push` trên prod.

---

## 2. BIẾN ĐẦU VÀO & PHÂN CHIA TRÁCH NHIỆM

### 2.1 Chủ dự án cung cấp cho agent

| Biến | Ví dụ | Bắt buộc |
|---|---|---|
| `DOMAIN` | `example.com` | Có (có thể thêm sau, xem 7.3 bước 13) |
| `CERT_EMAIL` | email nhận thông báo Let's Encrypt | Có |
| `GIT_REPO_URL` | repo (kèm deploy key/token nếu private) | Có |
| `ADMIN_EMAIL` | tài khoản admin đầu tiên | Có |
| `S3_BUCKET`, `S3_PUBLIC_BASE_URL` | `bm-media`, `https://bm-media.s3.ap-southeast-2.amazonaws.com` (hoặc domain CloudFront) | Có cho prod |
| `BACKUP_S3_URI` | `s3://bm-backups/db/` | Không (nếu trống, chỉ giữ bản backup local) |
| `TURNSTILE_*` | Cloudflare Turnstile site/secret key | Không |

### 2.2 Chủ dự án tự làm trên AWS (agent không cần quyền AWS Console)

- Gắn **Elastic IP** cho EC2.
- Security Group inbound: `80` và `443` từ `0.0.0.0/0`, `22` từ IP của bạn. **Không mở 1433, 3000, 5000.**
- Gắn **IAM Role** cho EC2 với quyền `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:ListBucket` trên bucket media (và `s3:PutObject` trên prefix backup nếu dùng).
- Tạo S3 bucket; cho phép đọc công khai (bucket policy cho prefix `media/*`) hoặc đặt CloudFront phía trước.
- Trỏ DNS: bản ghi `A` cho `@` và `www` về Elastic IP.
- Chụp EBS snapshot trước ngày go-live.

### 2.3 Ngân sách tài nguyên (4 GiB RAM, 2 vCPU)

| Thành phần | RAM dự kiến |
|---|---|
| SQL Server Express (giới hạn cứng) | 1.5 GiB |
| NestJS backend | ~0.3 GiB |
| Next.js server | ~0.5 GiB |
| OS + Nginx + Docker | ~0.6 GiB |
| **Tổng khi chạy** | **~2.9 GiB** |
| Swap (bắt buộc tạo) | 2 GiB |

Quy tắc: build backend và frontend **tuần tự**, không song song. Khi build luôn đặt `NODE_OPTIONS=--max-old-space-size=1536`.

> Lưu ý hiệu năng: server ở Sydney, người dùng chủ yếu ở Việt Nam (độ trễ khoảng 150–200 ms). Tùy chọn sau go-live: đặt Cloudflare (proxy) hoặc CloudFront phía trước để cache tài nguyên tĩnh. Nếu bật, cần cấu hình Nginx lấy IP thật từ header `CF-Connecting-IP` / `X-Forwarded-For`.

---

## 3. KIẾN TRÚC & CẤU TRÚC THƯ MỤC

```
Trình duyệt ──HTTPS──> Nginx (80/443)
                         ├─ /            -> Next.js   127.0.0.1:3000  (SSR/ISR)
                         ├─ /api/*       -> NestJS    127.0.0.1:5000  (REST)
                         ├─ /go/:id      -> NestJS    127.0.0.1:5000  (affiliate redirect 302)
                         └─ /internal/*  -> 404 (chặn ở Nginx)

Next.js (server) ──http://127.0.0.1:5000/api──> NestJS ──> SQL Server (Docker, 127.0.0.1:1433)
NestJS ──> AWS S3 (upload media, qua IAM Role)
NestJS ──POST http://127.0.0.1:3000/internal/revalidate──> Next.js (làm mới cache khi admin sửa nội dung)
```

**Cùng một origin** (`https://DOMAIN`): trình duyệt gọi API bằng đường dẫn tương đối `/api/...`, nên không cần CORS và cookie `SameSite=Lax` hoạt động bình thường.

```
book-marketing/
├─ backend/
│  ├─ prisma/ { schema.prisma, seed.ts, migrations/ }
│  ├─ src/
│  │  ├─ main.ts, app.module.ts
│  │  ├─ common/ { guards/, decorators/, filters/, utils/slugify.ts, utils/sanitize.ts }
│  │  ├─ prisma/  auth/  users/  categories/  books/  articles/  leads/
│  │  ├─ tracking/  banners/  settings/  uploads/  dashboard/  revalidate/  health/
│  └─ test/
├─ frontend/
│  ├─ src/
│  │  ├─ app/
│  │  │  ├─ (public)/ { page.tsx, sach/, danh-muc/, blog/, lien-he/, gioi-thieu/, chinh-sach-bao-mat/ }
│  │  │  ├─ admin/ { login/, (panel)/... }
│  │  │  ├─ internal/revalidate/route.ts
│  │  │  ├─ sitemap.ts, robots.ts, not-found.tsx, error.tsx
│  │  ├─ components/ { ui/, layout/, book/, three/, motion/, admin/ }
│  │  ├─ lib/ { api.ts, seo.ts, utils.ts }
│  │  └─ middleware.ts
│  └─ public/ { placeholders/ }
├─ deploy/
│  ├─ ecosystem.config.js
│  ├─ nginx/ { bookmarketing.conf, bm-proxy.conf }
│  ├─ scripts/ { start-db.sh, backup-db.sh, deploy.sh }
│  └─ .env.db.example
├─ DECISIONS.md, README.md, .gitignore
```

Không dùng npm workspaces, không có package `shared`. Hai dự án độc lập, hợp đồng giữa chúng là **Mục 5.4**.

---

## 4. CƠ SỞ DỮ LIỆU

### 4.1 Quy tắc bắt buộc với Prisma + SQL Server

- **Không viết SQL DDL tay.** Schema chỉ nằm trong `schema.prisma`. Dev: `npx prisma migrate dev --name <ten>`. Prod: **chỉ** `npx prisma migrate deploy`.
- SQL Server **không hỗ trợ enum** trong Prisma: dùng `String` và validate bằng `class-validator` (`IsIn`). Các giá trị hợp lệ ghi ở comment.
- SQL Server **không hỗ trợ `onDelete: Restrict`**: dùng `NoAction`.
- SQL Server cấm "multiple cascade paths": mỗi bảng con chỉ có **một** đường `Cascade` từ cha. Bảng log `ClickEvent` **không có FK** (cố ý).
- **Không dùng** `mode: 'insensitive'` (SQL Server không hỗ trợ). Tìm kiếm không phân biệt hoa/thường và dấu dựa vào collation của database (xem 7.3 bước 5).
- Thời gian lưu UTC (`DateTime2`). Hiển thị ở UI theo `Asia/Ho_Chi_Minh`.
- Khóa chính `UniqueIdentifier` (GUID) có thể trả về chữ hoa. Chuẩn hóa `toLowerCase()` ở lớp API nếu cần so sánh. Dữ liệu công khai luôn dùng `slug`, không lộ GUID.
- Connection string:
  `sqlserver://127.0.0.1:1433;database=BookMarketingDB;user=sa;password=<PASSWORD>;encrypt=true;trustServerCertificate=true`
  Mật khẩu DB chỉ gồm `[A-Za-z0-9]` (xem cách sinh ở 7.3 bước 4) để không phải escape ký tự `;`, `{`, `}`, `@`.

### 4.2 `backend/prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlserver"
  url      = env("DATABASE_URL")
}

model Role {
  id          Int     @id @default(autoincrement())
  name        String  @unique @db.NVarChar(50)   // ADMIN | MARKETING
  description String? @db.NVarChar(255)
  users       User[]

  @@map("Roles")
}

model User {
  id           String    @id @default(dbgenerated("NEWID()")) @db.UniqueIdentifier
  email        String    @unique @db.NVarChar(255)
  passwordHash String    @map("password_hash") @db.NVarChar(255)
  fullName     String    @map("full_name") @db.NVarChar(100)
  roleId       Int       @map("role_id")
  isActive     Boolean   @default(true) @map("is_active")
  lastLoginAt  DateTime? @map("last_login_at") @db.DateTime2
  createdAt    DateTime  @default(now()) @map("created_at") @db.DateTime2
  updatedAt    DateTime  @updatedAt @map("updated_at") @db.DateTime2

  role     Role      @relation(fields: [roleId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  articles Article[]

  @@index([roleId])
  @@map("Users")
}

model Category {
  id          Int     @id @default(autoincrement())
  name        String  @db.NVarChar(100)
  slug        String  @unique @db.VarChar(120)
  description String? @db.NVarChar(Max)
  sortOrder   Int     @default(0) @map("sort_order")
  books       Book[]

  @@map("Categories")
}

model Book {
  id               Int       @id @default(autoincrement())
  title            String    @db.NVarChar(255)
  slug             String    @unique @db.VarChar(200)
  author           String    @db.NVarChar(150)
  publisher        String?   @db.NVarChar(150)
  publishYear      Int?      @map("publish_year")
  pageCount        Int?      @map("page_count")
  isbn             String?   @db.VarChar(20)
  coverImage       String    @map("cover_image") @db.NVarChar(500)
  backCoverImage   String?   @map("back_cover_image") @db.NVarChar(500)
  model3dUrl       String?   @map("model_3d_url") @db.NVarChar(500)   // GLB, tùy chọn
  shortDescription String    @map("short_description") @db.NVarChar(500)
  description      String    @db.NVarChar(Max)                         // HTML đã sanitize
  isFeatured       Boolean   @default(false) @map("is_featured")
  status           String    @default("DRAFT") @db.VarChar(20)        // DRAFT | PUBLISHED
  publishedAt      DateTime? @map("published_at") @db.DateTime2
  metaTitle        String?   @map("meta_title") @db.NVarChar(200)
  metaDescription  String?   @map("meta_description") @db.NVarChar(320)
  categoryId       Int       @map("category_id")
  createdAt        DateTime  @default(now()) @map("created_at") @db.DateTime2
  updatedAt        DateTime  @updatedAt @map("updated_at") @db.DateTime2

  category Category        @relation(fields: [categoryId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  links    AffiliateLink[]
  images   BookImage[]

  @@index([categoryId])
  @@index([status, isFeatured])
  @@index([status, publishedAt])
  @@map("Books")
}

model BookImage {            // ảnh xem trước các trang sách (dùng cho hiệu ứng lật trang)
  id        Int     @id @default(autoincrement())
  bookId    Int     @map("book_id")
  url       String  @db.NVarChar(500)
  caption   String? @db.NVarChar(200)
  sortOrder Int     @default(0) @map("sort_order")

  book Book @relation(fields: [bookId], references: [id], onDelete: Cascade)

  @@index([bookId, sortOrder])
  @@map("BookImages")
}

model AffiliateLink {
  id           Int     @id @default(autoincrement())
  bookId       Int     @map("book_id")
  platformName String  @map("platform_name") @db.NVarChar(50)   // Shopee, Tiki, Lazada, Fahasa...
  affiliateUrl String  @map("affiliate_url") @db.NVarChar(2000) // chỉ http/https, KHÔNG trả ra API public
  priceDisplay Int?    @map("price_display")                     // VND, giá tham khảo
  sortOrder    Int     @default(0) @map("sort_order")
  isActive     Boolean @default(true) @map("is_active")

  book Book @relation(fields: [bookId], references: [id], onDelete: Cascade)

  @@index([bookId])
  @@map("AffiliateLinks")
}

model ClickEvent {           // bảng log, cố ý KHÔNG có khóa ngoại
  id           Int      @id @default(autoincrement())
  bookId       Int      @map("book_id")
  linkId       Int      @map("link_id")
  platformName String   @map("platform_name") @db.NVarChar(50)
  ipHash       String?  @map("ip_hash") @db.VarChar(64)
  userAgent    String?  @map("user_agent") @db.NVarChar(300)
  referrer     String?  @db.NVarChar(500)
  isBot        Boolean  @default(false) @map("is_bot")
  createdAt    DateTime @default(now()) @map("created_at") @db.DateTime2

  @@index([bookId, createdAt])
  @@index([linkId])
  @@index([createdAt])
  @@map("ClickEvents")
}

model Article {
  id              Int       @id @default(autoincrement())
  title           String    @db.NVarChar(255)
  slug            String    @unique @db.VarChar(200)
  excerpt         String?   @db.NVarChar(500)
  thumbnail       String    @db.NVarChar(500)
  content         String    @db.NVarChar(Max)                    // HTML đã sanitize
  authorId        String    @map("author_id") @db.UniqueIdentifier
  status          String    @default("DRAFT") @db.VarChar(20)    // DRAFT | PUBLISHED
  publishedAt     DateTime? @map("published_at") @db.DateTime2
  metaTitle       String?   @map("meta_title") @db.NVarChar(200)
  metaDescription String?   @map("meta_description") @db.NVarChar(320)
  createdAt       DateTime  @default(now()) @map("created_at") @db.DateTime2
  updatedAt       DateTime  @updatedAt @map("updated_at") @db.DateTime2

  author User @relation(fields: [authorId], references: [id], onDelete: NoAction, onUpdate: NoAction)

  @@index([status, publishedAt])
  @@index([authorId])
  @@map("Articles")
}

model Lead {
  id          String    @id @default(dbgenerated("NEWID()")) @db.UniqueIdentifier
  fullName    String    @map("full_name") @db.NVarChar(100)
  email       String    @db.NVarChar(255)
  phoneNumber String?   @map("phone_number") @db.VarChar(20)
  note        String?   @db.NVarChar(2000)
  consent     Boolean   @default(false)                          // đồng ý xử lý dữ liệu cá nhân
  consentAt   DateTime? @map("consent_at") @db.DateTime2
  source      String?   @db.NVarChar(255)                        // đường dẫn trang gửi form
  bookSlug    String?   @map("book_slug") @db.VarChar(200)
  utmSource   String?   @map("utm_source") @db.NVarChar(100)
  utmMedium   String?   @map("utm_medium") @db.NVarChar(100)
  utmCampaign String?   @map("utm_campaign") @db.NVarChar(100)
  status      String    @default("NEW") @db.VarChar(20)          // NEW | CONTACTED | CLOSED
  ipHash      String?   @map("ip_hash") @db.VarChar(64)
  createdAt   DateTime  @default(now()) @map("created_at") @db.DateTime2

  @@index([status, createdAt])
  @@index([email])
  @@map("Leads")
}

model Banner {
  id        Int      @id @default(autoincrement())
  title     String   @db.NVarChar(150)
  subtitle  String?  @db.NVarChar(300)
  imageUrl  String   @map("image_url") @db.NVarChar(500)
  linkUrl   String?  @map("link_url") @db.NVarChar(500)
  sortOrder Int      @default(0) @map("sort_order")
  isActive  Boolean  @default(true) @map("is_active")
  createdAt DateTime @default(now()) @map("created_at") @db.DateTime2

  @@map("Banners")
}

model SiteSetting {
  key   String @id @db.VarChar(100)
  value String @db.NVarChar(Max)

  @@map("SiteSettings")
}
```

`SiteSetting` keys chuẩn: `site_name`, `tagline`, `contact_email`, `contact_phone`, `facebook_url`, `default_og_image`, `footer_text`, `affiliate_disclosure`.

### 4.3 Seed (`prisma/seed.ts`, chạy bằng `npx prisma db seed`, **idempotent** bằng `upsert`)

- Tạo 2 role: `ADMIN`, `MARKETING`.
- Tạo admin đầu tiên từ `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_FULL_NAME` (bcryptjs cost 12). Nếu đã tồn tại thì bỏ qua, **không ghi đè mật khẩu**.
- Tạo 4 danh mục mẫu, 6 sách mẫu (trạng thái `PUBLISHED`, mỗi sách 1–2 link affiliate giả), 2 banner, 2 bài blog, và đầy đủ `SiteSetting`.
- Ảnh mẫu dùng file trong `frontend/public/placeholders/` (agent tự tạo SVG/WebP đơn giản), URL dạng `/placeholders/cover-1.svg`.
- Cấu hình `package.json` của backend: `"prisma": { "seed": "tsx prisma/seed.ts" }`.

---

## 5. BACKEND (NestJS)

### 5.1 Cấu hình bắt buộc trong `main.ts`

- Dùng `NestExpressApplication`. `app.set('trust proxy', 1)` (nếu thiếu, cookie `Secure` và IP thật sẽ sai sau Nginx).
- Lắng nghe `HOST=127.0.0.1`, `PORT=5000`.
- `app.setGlobalPrefix('api', { exclude: [{ path: 'go/:linkId', method: RequestMethod.GET }] })`.
- `helmet()`, `cookie-parser`, giới hạn body JSON `1mb`, `app.enableShutdownHooks()`.
- `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`.
- Exception filter toàn cục: không bao giờ trả stack trace ở prod. Ánh xạ lỗi Prisma: `P2002` → `409 Conflict` ("Giá trị đã tồn tại"), `P2025` → `404`, `P2003` → `409` ("Đang được sử dụng").
- Swagger tại `/api/docs` **chỉ khi** `NODE_ENV !== 'production'`.
- Không bật CORS ở prod (cùng origin). Dev dùng proxy rewrite của Next.

### 5.2 Nền tảng bảo mật ở mức code (rẻ nhưng bắt buộc)

- **Deny-by-default:** đăng ký `JwtAuthGuard` và `RolesGuard` là `APP_GUARD` toàn cục. Endpoint công khai phải gắn rõ `@Public()`. Mọi route dưới `/api/admin/*` tự động yêu cầu đăng nhập.
- `@Roles('ADMIN')` ở controller/handler cho chức năng chỉ Admin (xem ma trận 5.3).
- `JwtStrategy.validate` nạp user từ DB mỗi request và từ chối nếu `isActive = false` (vô hiệu hóa tài khoản có hiệu lực ngay).
- Cookie `bm_token`: `HttpOnly`, `Secure` (theo biến `COOKIE_SECURE`, mặc định `true` ở prod), `SameSite=Lax`, `Path=/`, `maxAge` 8 giờ. Logout xóa cookie. Với request ghi dữ liệu (POST/PATCH/PUT/DELETE) kiểm tra header `Origin` (nếu có) phải trùng `SITE_URL`.
- Throttle toàn cục 120 request/phút/IP. `POST /api/auth/login`: 5 lần/phút/IP. `POST /api/leads`: 5 lần/10 phút/IP.
- Chỉ dùng Prisma Client có tham số. **Cấm** `$queryRawUnsafe` / `$executeRawUnsafe`.
- Nội dung HTML (`Book.description`, `Article.content`) được `sanitize-html` ở backend **khi lưu**; cho phép thẻ: `p, h2, h3, h4, ul, ol, li, strong, em, a, blockquote, img, br, hr, figure, figcaption, table, thead, tbody, tr, th, td`; `a` chỉ `href` http/https/mailto và tự thêm `rel="noopener noreferrer"`; `img` chỉ `src` http/https hoặc đường dẫn tương đối.
- Mọi URL do admin nhập (`affiliateUrl`, `linkUrl`) phải qua `@IsUrl({ protocols: ['http','https'], require_protocol: true })`.

### 5.3 Ma trận phân quyền (RBAC)

| Chức năng | ADMIN | MARKETING |
|---|:-:|:-:|
| Sách, ảnh, link affiliate (CRUD) | ✓ | ✓ |
| Danh mục (CRUD) | ✓ | ✓ |
| Bài viết (CRUD) | ✓ | ✓ |
| Banner (CRUD) | ✓ | ✓ |
| Leads: xem, đổi trạng thái, export CSV | ✓ | ✓ |
| Leads: xóa | ✓ | ✗ |
| Dashboard thống kê | ✓ | ✓ |
| Người dùng (CRUD), Cài đặt site | ✓ | ✗ |

Frontend ẩn menu theo vai trò, nhưng **quyền thật nằm ở backend**.

### 5.4 Hợp đồng API

Quy ước chung: JSON, tiền tố `/api`. Danh sách phân trang trả `{ items, total, page, pageSize }`. Lỗi trả `{ statusCode, message, errors? }`. `pageSize` mặc định 12, tối đa 50.

**Public** (gắn `@Public()`; chỉ trả bản ghi `status = PUBLISHED` và `publishedAt <= now`):

| Method | Path | Mô tả |
|---|---|---|
| GET | `/api/books` | Query: `page, pageSize, category (slug), q (tìm theo title/author), featured (true), sort (newest\|title)` |
| GET | `/api/books/:slug` | Chi tiết (xem dưới) |
| GET | `/api/categories` | Kèm `bookCount` (chỉ đếm sách đã xuất bản) |
| GET | `/api/articles` | Query: `page, pageSize, q` |
| GET | `/api/articles/:slug` | Chi tiết bài viết |
| GET | `/api/banners` | Banner `isActive`, theo `sortOrder` |
| GET | `/api/settings/public` | Object key→value của `SiteSetting` |
| POST | `/api/leads` | Gửi form (xem dưới) |
| GET | `/go/:linkId` | **Không có tiền tố `/api`.** Ghi click rồi `302` sang `affiliateUrl` |
| GET | `/api/health` | `{ status: "ok", db: "up" }` (kiểm tra `SELECT 1`) |

`GET /api/books` mỗi phần tử: `{ id, slug, title, author, coverImage, shortDescription, isFeatured, category: { name, slug } }`.

`GET /api/books/:slug` trả thêm: `description, publisher, publishYear, pageCount, isbn, backCoverImage, model3dUrl, publishedAt, metaTitle, metaDescription, images: [{ url, caption }], links: [{ id, platformName, priceDisplay }], related: [4 sách cùng danh mục]`. **Tuyệt đối không trả `affiliateUrl`**: nút "Mua" luôn trỏ tới `/go/:linkId` để mọi lượt nhấp đều được ghi nhận.

`POST /api/leads` body:
```json
{ "fullName": "", "email": "", "phoneNumber": "", "note": "", "consent": true,
  "source": "/sach/ten-sach", "bookSlug": "", "utmSource": "", "utmMedium": "", "utmCampaign": "",
  "website": "", "turnstileToken": "" }
```
Quy tắc: `fullName`, `email` (hợp lệ), `consent` (**phải `true`**) bắt buộc; `phoneNumber` khớp `^(\+?84|0)\d{9,10}$` nếu có; `note` ≤ 2000 ký tự. `website` là **honeypot**: nếu có giá trị thì trả `201 { ok: true }` nhưng không lưu. Nếu có `TURNSTILE_SECRET` thì xác minh `turnstileToken` với Cloudflare, sai trả `400`. Lưu `consentAt = now`, `ipHash`. Thành công trả `201 { ok: true }`.

**Auth:**

| Method | Path | Mô tả |
|---|---|---|
| POST | `/api/auth/login` | `{ email, password }`; đặt cookie, trả `{ id, email, fullName, role }`; cập nhật `lastLoginAt`. Sai thông tin: `401` với thông báo chung, không nói rõ email hay mật khẩu sai |
| POST | `/api/auth/logout` | Xóa cookie |
| GET | `/api/auth/me` | Thông tin user hiện tại (dùng để dựng menu) |

**Admin** (tất cả yêu cầu đăng nhập; vai trò theo 5.3):

| Method | Path | Mô tả |
|---|---|---|
| GET/POST | `/api/admin/books` | Danh sách (lọc `q, status, category`) / tạo |
| GET/PATCH/DELETE | `/api/admin/books/:id` | Payload gồm cả `images[]` và `links[]` lồng bên trong; backend **thay thế toàn bộ** hai mảng này trong một transaction |
| GET/POST | `/api/admin/categories` | |
| PATCH/DELETE | `/api/admin/categories/:id` | Xóa danh mục còn sách: `409` |
| GET/POST | `/api/admin/articles` | |
| GET/PATCH/DELETE | `/api/admin/articles/:id` | `authorId` lấy từ người đăng nhập khi tạo |
| GET/POST | `/api/admin/banners` | |
| PATCH/DELETE | `/api/admin/banners/:id` | |
| GET | `/api/admin/leads` | Lọc `q, status, from, to, page` |
| PATCH | `/api/admin/leads/:id` | `{ status }` |
| DELETE | `/api/admin/leads/:id` | **ADMIN** |
| GET | `/api/admin/leads/export` | CSV, UTF-8 **có BOM** (để Excel hiển thị đúng tiếng Việt) |
| GET/PUT | `/api/admin/settings` | **ADMIN** |
| GET/POST | `/api/admin/users` | **ADMIN**. Không cho tự xóa/vô hiệu hóa chính mình, không cho xóa admin cuối cùng |
| PATCH/DELETE | `/api/admin/users/:id` | **ADMIN**. Đổi mật khẩu qua `PATCH` với `password` |
| POST | `/api/admin/uploads` | multipart, xem 5.6 |
| GET | `/api/admin/dashboard/stats` | Xem dưới |

`GET /api/admin/dashboard/stats` trả: tổng số sách / bài viết / leads mới, tổng click 30 ngày, click theo ngày (30 ngày), top 10 sách theo click, top nền tảng theo click. **Loại `isBot = true`** khỏi mọi số liệu click.

Slug: tự sinh từ tiêu đề bằng `slugify` tiếng Việt (bỏ dấu bằng `normalize('NFD')`, `đ/Đ → d`, chữ thường, ký tự lạ → `-`). Trùng slug thì thêm hậu tố `-2`, `-3`. Admin có thể sửa slug tay. Khi chuyển trạng thái sang `PUBLISHED` mà `publishedAt` rỗng thì gán `now`.

### 5.5 Theo dõi click affiliate: `GET /go/:linkId`

1. Tìm link `isActive = true` thuộc sách `PUBLISHED`. Không có: `302` về `/`.
2. Ghi `ClickEvent` **không chờ** (fire-and-forget, lỗi ghi log không được làm hỏng redirect). `ipHash = sha256(ip + IP_HASH_SALT + yyyy-mm-dd)`; không lưu IP thô. `isBot = true` nếu User-Agent khớp `/bot|crawl|spider|slurp|facebookexternalhit|preview|headless|monitor/i`.
3. Trả `302` tới `affiliateUrl`, kèm header `Cache-Control: no-store` và `X-Robots-Tag: noindex`.
4. Trên frontend, nút mua là thẻ `<a href="/go/{id}" target="_blank" rel="sponsored nofollow noopener">`. Hoạt động cả khi tắt JavaScript, không bị chặn popup.

### 5.6 Upload media (`POST /api/admin/uploads`)

- multipart field `file`, field `folder` ∈ `books | articles | banners | models`.
- Ảnh (jpeg/png/webp/avif, tối đa 8 MB): **kiểm tra nội dung thật bằng `sharp.metadata()`** (không tin phần mở rộng/MIME do client gửi), resize cạnh dài tối đa 2000 px, `rotate()` theo EXIF, chuyển sang **WebP** chất lượng 82.
- Mô hình 3D `.glb` (tối đa 25 MB): kiểm tra 4 byte đầu là `glTF`.
- Khóa lưu: `media/{folder}/{yyyy}/{mm}/{uuid}.{ext}`, header `Cache-Control: public, max-age=31536000, immutable`.
- Interface `StorageService.put(key, buffer, contentType) → publicUrl` với 2 driver: `s3` (`@aws-sdk/client-s3`, credentials lấy tự động từ IAM Role) và `local` (ghi vào `backend/uploads/`, phục vụ tại `http://localhost:5000/uploads/`, **chỉ dùng ở dev**). Chọn bằng `STORAGE_DRIVER`.
- Trả `{ url }`.

### 5.7 Làm mới cache frontend (`RevalidateService`)

Sau mỗi thao tác tạo/sửa/xóa sách, danh mục, bài viết, banner, cài đặt, backend gọi (không chờ, có timeout 3 giây, lỗi chỉ ghi log):

```
POST {FRONTEND_INTERNAL_URL}/internal/revalidate
Header: x-revalidate-secret: {REVALIDATE_SECRET}
Body:   { "tags": ["books", "book:ten-sach", "categories"] }
```

Tag chuẩn: `books`, `book:{slug}`, `categories`, `articles`, `article:{slug}`, `banners`, `settings`. Khi đổi slug, làm mới cả slug cũ lẫn mới.

### 5.8 Logging & kiểm thử

- Dùng `Logger` của Nest, mỗi request ghi một dòng (method, path, status, ms). Không log body, không log mật khẩu.
- Jest e2e (supertest) tối thiểu: (1) đăng nhập đúng/sai, (2) MARKETING gọi `/api/admin/users` nhận `403`, (3) gọi `/api/admin/books` không cookie nhận `401`, (4) `/go/:id` trả `302` và tạo `ClickEvent`, (5) `/api/leads` với honeypot không lưu, thiếu `consent` trả `400`, (6) `/api/books` không lộ `affiliateUrl` và không trả sách `DRAFT`.

---

## 6. FRONTEND (Next.js)

### 6.1 Lấy dữ liệu & caching

- Cấu hình: `NEXT_PUBLIC_API_URL=/api` (client, đường dẫn tương đối) và `API_INTERNAL_URL=http://127.0.0.1:5000/api` (Server Components). **Chú ý:** biến `NEXT_PUBLIC_*` được nhúng lúc **build**, nên file env phải có trước `npm run build`.
- `lib/api.ts`: hàm `apiGet(path, { tags, revalidate })` dùng `fetch(..., { next: { tags, revalidate: 3600 } })`. Next 15 mặc định *không* cache `fetch`, nên **luôn khai báo `tags/revalidate` rõ ràng**.
- Trang chi tiết (`/sach/[slug]`, `/blog/[slug]`, `/danh-muc/[slug]`): `generateStaticParams` **trả `[]`** và `dynamicParams = true` (ISR theo yêu cầu). Nhờ đó build **không phụ thuộc** backend đang chạy.
- Route handler `app/internal/revalidate/route.ts` (POST): kiểm tra header `x-revalidate-secret`, gọi `revalidateTag(tag)` cho từng tag, trả `{ ok: true }`.
- Admin: toàn bộ client component, gọi `fetch('/api/admin/...', { credentials: 'include' })` qua React Query.
- Dev: `next.config.ts` có `rewrites` chuyển `/api/:path*` và `/go/:path*` sang `http://localhost:5000` (chỉ khi `NODE_ENV !== 'production'`).

### 6.2 `next.config.ts` (điểm bắt buộc)

- `compress: false` (để Nginx nén gzip, giảm tải CPU cho Node), `poweredByHeader: false`.
- `images: { formats: ['image/avif', 'image/webp'], minimumCacheTTL: 2592000, remotePatterns: [<host của S3_PUBLIC_BASE_URL>] }`. Host lấy từ `NEXT_PUBLIC_MEDIA_HOST`. Ở dev thêm pattern `localhost:5000` và `dangerouslyAllowLocalIP: true` (chỉ khi không phải production).
- Ảnh LCP (hero, bìa sách ở trang chi tiết) dùng `priority`; mọi `<Image>` phải có `sizes`.
- Font bằng `next/font/google` với `subsets: ['latin', 'vietnamese']`, `display: 'swap'`: **Playfair Display** (tiêu đề), **Be Vietnam Pro** (nội dung). Thiếu subset `vietnamese` sẽ bị lỗi hiển thị dấu.

### 6.3 Các trang

| Route | Render | Nội dung |
|---|---|---|
| `/` | ISR 1h | Hero parallax kiểu Glassmorphism + carousel banner (Embla); sách nổi bật (Staggered Fade In Up); danh mục; 3 bài blog mới; khối đăng ký nhận tư vấn |
| `/sach` | Dynamic (có `searchParams`), fetch cache theo tag | Lưới sách, lọc danh mục, ô tìm kiếm (debounce 400 ms), phân trang |
| `/sach/[slug]` | ISR | Bìa 2D (LCP) + viewer 3D (lazy), thông tin, các nút mua (`/go/:id`), mô tả, ảnh xem thử, sách liên quan, form lead (có `source` + `bookSlug`) |
| `/danh-muc/[slug]` | ISR | Danh sách sách theo danh mục |
| `/blog`, `/blog/[slug]` | ISR | Danh sách, bài viết (render HTML đã sanitize, có mục lục tự sinh từ `h2/h3`) |
| `/lien-he` | Static | Form lead |
| `/gioi-thieu`, `/chinh-sach-bao-mat` | Static | Nội dung tĩnh; trang chính sách ghi rõ mục đích thu thập, thời hạn lưu, quyền của người dùng (Nghị định 13/2023/NĐ-CP) |
| `/admin/login` | CSR | Đăng nhập |
| `/admin/*` | CSR, `noindex` | Xem 6.7 |
| `not-found`, `error` | | Trang lỗi cùng phong cách thiết kế |

`middleware.ts`: với `/admin/:path*` (trừ `/admin/login`), nếu không có cookie `bm_token` thì redirect `/admin/login`. Đây chỉ là tiện ích UX; quyền thật nằm ở backend.

### 6.4 Hệ thống thiết kế

- Phong cách: sang trọng, thư viện hiện đại. Màu qua CSS variables:
  - Light: nền ngà `#FBF8F1`, chữ `#14110F`, nhấn vàng đồng `#B8892E`.
  - Dark: nền `#0E0D0B`, bề mặt `#17150F`, chữ `#F2EDE3`, nhấn `#D8B35A`.
- Bo góc 12/20 px, bóng mềm. Glass: `backdrop-blur-xl bg-white/10 border border-white/20` (dark: `bg-white/5`).
- Giao diện mobile-first, kiểm tra ở 360 px, 768 px, 1280 px. Đạt mức a11y cơ bản: `alt` cho ảnh, tương phản đủ, focus ring thấy được, điều hướng bàn phím được.

### 6.5 Animation & 3D (có kiểm soát hiệu năng)

**Animation (Framer Motion):** thời lượng 0.5–0.8 s, easing `[0.22, 1, 0.36, 1]`, stagger 0.08 s, `whileInView` với `viewport={{ once: true, margin: '-80px' }}`. Chuyển trang: chỉ hiệu ứng *vào* qua `template.tsx` (fade + dịch lên 12 px); không làm hiệu ứng *thoát* (App Router không hỗ trợ ổn định). **Mọi animation phải tôn trọng `useReducedMotion()`**: khi bật thì tắt chuyển động, chỉ giữ fade ngắn.

**Lenis:** bọc trong layout `(public)` bằng `<ReactLenis root options={{ lerp: 0.1 }}>`. **Không** dùng ở `/admin`. Tắt khi `prefers-reduced-motion`. Phần tử có cuộn riêng (modal, dropdown) gắn `data-lenis-prevent`.

**Viewer 3D (`components/three/BookViewer3D.tsx`):**
- Là client component; được nạp bằng `dynamic(() => import(...), { ssr: false })` **từ một client component bọc ngoài** (Next 15 không cho `ssr:false` trong Server Component), và chỉ khởi tạo khi khối viewer **vào màn hình** (IntersectionObserver).
- Trước khi 3D sẵn sàng (và khi không hỗ trợ), hiển thị **ảnh bìa 2D** làm poster. LCP luôn là ảnh 2D.
- **Fallback 2D** (CSS tilt khi hover, không dùng three.js) nếu: màn hình < 768 px, `prefers-reduced-motion`, `navigator.hardwareConcurrency <= 4` kèm thiết bị cảm ứng, hoặc WebGL không khả dụng.
- Có `model3dUrl` → nạp GLB bằng `useGLTF` (drei). Không có → **dựng sách thủ tục**: `BoxGeometry` mỏng; mặt trước dùng `coverImage`, mặt sau `backCoverImage` (hoặc màu nền), gáy sách màu đồng nhất.
- Tương tác: di chuột thì sách xoay nhẹ (lerp theo con trỏ); kéo chuột xoay 360° (`OrbitControls`: tắt zoom, tắt pan, `autoRotate` khi rảnh); **bấm vào** thì bìa mở ra (bản lề quanh gáy, ~1.2 s) và hiện nút Trước/Sau để lật qua tối đa 6 ảnh trong `images[]` (mỗi trang là một mặt phẳng xoay quanh gáy).
- Hiệu năng: `<Canvas dpr={[1, 1.5]} frameloop="demand">` (chỉ vẽ lại khi có tương tác/animation), texture dùng WebP đã resize, GLB nên nén Draco, giải phóng tài nguyên khi unmount.

### 6.6 SEO (chỉ tiêu: Lighthouse mobile SEO ≥ 95)

- `<html lang="vi">`. Mỗi trang có `generateMetadata` (title dạng `%s | {site_name}`, description, canonical, Open Graph, Twitter card; `og:image` = bìa sách/thumbnail, dự phòng `default_og_image`). Ưu tiên `metaTitle/metaDescription` nếu có.
- JSON-LD: `WebSite` + `Organization` (trang chủ), `Book` (name, author, image, isbn, publisher, datePublished, description, inLanguage `vi`), `BlogPosting`, `BreadcrumbList`.
- `app/sitemap.ts` (động, gắn tag `books`/`articles` để làm mới được) và `app/robots.ts` (chặn `/admin`, `/go/`, `/api/`, `/internal/`; trỏ tới sitemap).
- Link affiliate luôn `rel="sponsored nofollow noopener"`. Hiển thị lời công khai quan hệ tiếp thị (`affiliate_disclosure`) ở chân trang và gần nút mua.
- Mỗi trang có đúng 1 thẻ `h1`; heading đúng thứ bậc; URL tiếng Việt không dấu.

### 6.7 Admin UI

- Layout: sidebar (menu theo vai trò) + khu nội dung. Dùng shadcn/ui (Table, Dialog, Form, Tabs, Toast). **Không** dùng Lenis, 3D, hay animation nặng ở admin.
- Màn hình: Dashboard, Sách (danh sách + form), Danh mục, Bài viết (TipTap), Banner, Leads, Người dùng (ADMIN), Cài đặt (ADMIN).
- Form Sách chia tab: *Thông tin* (tự sinh slug từ tiêu đề, sửa được), *Hình ảnh & 3D* (upload bìa trước/sau, GLB, ảnh xem thử kéo-thả đổi thứ tự), *Link mua* (mảng động: nền tảng, URL, giá tham khảo, bật/tắt), *SEO* (meta title/description, xem trước kết quả Google), nút **Lưu nháp / Xuất bản**.
- Bảng Leads: lọc theo trạng thái/ngày, đổi trạng thái nhanh, nút **Xuất CSV**.
- Mọi thao tác ghi hiện toast thành công/thất bại; có hộp thoại xác nhận trước khi xóa.

### 6.8 Ngân sách hiệu năng (đo trên bản production, mobile)

- Trang chủ và trang sách: LCP < 2.5 s, CLS < 0.1, INP < 200 ms, Lighthouse Performance ≥ 85. (Chỉ tiêu này là lý do 3D phải nạp lười và có fallback.)
- JS ban đầu của trang chủ < 200 KB gzip (không tính chunk 3D).

---

## 7. HẠ TẦNG & TRIỂN KHAI (cho Hermes agent)

### 7.1 Vị trí & quyền

- Mã nguồn: `/opt/book-marketing` (chủ sở hữu `ubuntu`, **không** dùng `/var/www` + `sudo git clone`).
- Backup: `/opt/book-marketing-backups`.
- Mọi lệnh `npm`, `pm2`, `git` chạy bằng user `ubuntu`, không dùng `sudo`.
- Agent được dùng `sudo` cho `apt`, `systemctl`, `nginx`, `docker`, `certbot`, tạo swap.

### 7.2 File cấu hình

**`deploy/ecosystem.config.js`**
```js
module.exports = {
  apps: [
    {
      name: 'book-backend',
      cwd: '/opt/book-marketing/backend',
      script: 'dist/main.js',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '450M',
      autorestart: true,
      time: true,
    },
    {
      name: 'book-frontend',
      cwd: '/opt/book-marketing/frontend',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000 -H 127.0.0.1',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '700M',
      autorestart: true,
      time: true,
    },
  ],
};
```
(Backend đọc `backend/.env` qua `@nestjs/config`; frontend đọc `frontend/.env.production`.)

**`deploy/scripts/start-db.sh`** (idempotent)
```bash
#!/usr/bin/env bash
set -euo pipefail
source /opt/book-marketing/deploy/.env.db   # chứa DB_PASSWORD, BACKUP_S3_URI (tùy chọn)

docker volume create mssql_data >/dev/null

if ! docker ps -a --format '{{.Names}}' | grep -qx sqlserver; then
  docker run -d --name sqlserver --restart unless-stopped \
    -e ACCEPT_EULA=Y -e MSSQL_PID=Express \
    -e MSSQL_SA_PASSWORD="$DB_PASSWORD" \
    -e MSSQL_MEMORY_LIMIT_MB=1536 \
    --memory=2g \
    -p 127.0.0.1:1433:1433 \
    -v mssql_data:/var/opt/mssql \
    mcr.microsoft.com/mssql/server:2022-latest
fi
docker start sqlserver >/dev/null 2>&1 || true

SQLCMD="docker exec sqlserver /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P $DB_PASSWORD"

for i in $(seq 1 60); do
  $SQLCMD -Q "SELECT 1" >/dev/null 2>&1 && break
  sleep 2
done
$SQLCMD -Q "SELECT 1" >/dev/null

# Tạo DB (ưu tiên collation tiếng Việt không phân biệt hoa/thường và dấu; lỗi thì dùng mặc định)
$SQLCMD -b -Q "IF DB_ID('BookMarketingDB') IS NULL CREATE DATABASE BookMarketingDB COLLATE Vietnamese_100_CI_AI;" \
  || $SQLCMD -b -Q "IF DB_ID('BookMarketingDB') IS NULL CREATE DATABASE BookMarketingDB;"

# Thư mục backup trong container
docker exec -u 0 sqlserver bash -c 'mkdir -p /var/opt/mssql/backup && chown mssql:root /var/opt/mssql/backup'
echo "DB ready"
```

**`deploy/scripts/backup-db.sh`**
```bash
#!/usr/bin/env bash
set -euo pipefail
source /opt/book-marketing/deploy/.env.db
TS=$(date -u +%Y%m%d-%H%M%S)
FILE="BookMarketingDB-$TS.bak"
OUT=/opt/book-marketing-backups
mkdir -p "$OUT"

docker exec sqlserver /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P "$DB_PASSWORD" -b \
  -Q "BACKUP DATABASE BookMarketingDB TO DISK='/var/opt/mssql/backup/$FILE' WITH INIT, CHECKSUM"
docker cp "sqlserver:/var/opt/mssql/backup/$FILE" "$OUT/$FILE"
docker exec sqlserver rm -f "/var/opt/mssql/backup/$FILE"
gzip -f "$OUT/$FILE"

if [ -n "${BACKUP_S3_URI:-}" ]; then
  aws s3 cp "$OUT/$FILE.gz" "$BACKUP_S3_URI" || echo "WARN: upload S3 thất bại, giữ bản local"
fi
find "$OUT" -name '*.bak.gz' -mtime +7 -delete
echo "Backup OK: $OUT/$FILE.gz"
```
Cron (user `ubuntu`, 02:00 giờ Việt Nam = 19:00 UTC): `0 19 * * * /opt/book-marketing/deploy/scripts/backup-db.sh >> /opt/book-marketing-backups/backup.log 2>&1`

**`deploy/scripts/deploy.sh`** (dùng cho các lần cập nhật sau)
```bash
#!/usr/bin/env bash
set -euo pipefail
cd /opt/book-marketing
PREV=$(git rev-parse HEAD)
bash deploy/scripts/backup-db.sh || echo "WARN: backup thất bại"
git pull --ff-only
export NODE_OPTIONS=--max-old-space-size=1536

( cd backend  && npm ci && npx prisma generate && npx prisma migrate deploy && npm run build )
( cd frontend && npm ci && npm run build )

pm2 reload deploy/ecosystem.config.js --update-env
sleep 5
curl -fsS http://127.0.0.1:5000/api/health
curl -fsSI http://127.0.0.1:3000/ >/dev/null
echo "DEPLOY OK: $PREV -> $(git rev-parse HEAD)"
```
Rollback code: `git checkout <PREV> && bash deploy/scripts/deploy.sh`. Migration chỉ đi tiến; nếu migration làm hỏng dữ liệu, khôi phục từ file backup mới nhất.

**`deploy/nginx/bm-proxy.conf`** (copy vào `/etc/nginx/snippets/bm-proxy.conf`)
```nginx
proxy_http_version 1.1;
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection $connection_upgrade;
proxy_read_timeout 60s;
```

**`deploy/nginx/bookmarketing.conf`** (copy vào `/etc/nginx/sites-available/bookmarketing`; thay `DOMAIN`)
```nginx
map $http_upgrade $connection_upgrade { default upgrade; '' close; }

server {
  listen 80;
  listen [::]:80;
  server_name DOMAIN www.DOMAIN;

  server_tokens off;
  client_max_body_size 2m;

  gzip on;
  gzip_comp_level 5;
  gzip_min_length 1024;
  gzip_vary on;
  gzip_types text/plain text/css application/json application/javascript text/xml application/xml image/svg+xml;

  add_header X-Content-Type-Options nosniff always;
  add_header X-Frame-Options SAMEORIGIN always;
  add_header Referrer-Policy strict-origin-when-cross-origin always;

  location /internal/ { return 404; }

  location /api/admin/uploads {
    client_max_body_size 30m;
    include /etc/nginx/snippets/bm-proxy.conf;
    proxy_pass http://127.0.0.1:5000;
  }

  location /api/ {
    include /etc/nginx/snippets/bm-proxy.conf;
    proxy_pass http://127.0.0.1:5000;
  }

  location /go/ {
    include /etc/nginx/snippets/bm-proxy.conf;
    proxy_pass http://127.0.0.1:5000;
  }

  location / {
    include /etc/nginx/snippets/bm-proxy.conf;
    proxy_pass http://127.0.0.1:3000;
  }
}
```
Sau khi Certbot chạy, thêm vào khối `443`: `add_header Strict-Transport-Security "max-age=31536000" always;`. Chỉ thêm HSTS sau khi đã xác nhận HTTPS hoạt động tốt.

### 7.3 Runbook triển khai lần đầu (thực hiện đúng thứ tự)

> Mỗi bước kết thúc bằng **Verify**; chỉ sang bước kế tiếp khi Verify đạt.

**Bước 1 — Kiểm tra máy.** `uname -m` phải là `x86_64`; `free -h` (≈ 4 GiB); `lsb_release -a`. Nếu kiến trúc là `aarch64` thì dừng và báo cáo (image SQL Server cần x86_64).

**Bước 2 — Cập nhật hệ thống & swap 2 GiB.**
```bash
sudo apt update && sudo apt upgrade -y
if ! swapon --show | grep -q swapfile; then
  sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
  sudo mkswap /swapfile && sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi
```
Verify: `free -h` thấy Swap 2.0Gi.

**Bước 3 — Cài phần mềm nền.**
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx docker.io git build-essential unzip curl
sudo npm install -g pm2
sudo systemctl enable --now docker nginx
sudo usermod -aG docker ubuntu          # cần đăng nhập lại SSH để có hiệu lực
# AWS CLI v2 (chỉ cần nếu dùng BACKUP_S3_URI)
curl -fsSL "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o /tmp/awscliv2.zip \
  && unzip -q -o /tmp/awscliv2.zip -d /tmp && sudo /tmp/aws/install --update
```
Verify: `node -v` (v22.x), `pm2 -v`, `nginx -v`, `docker --version`.

**Bước 4 — Sinh bí mật & lưu.**
```bash
sudo mkdir -p /opt/book-marketing && sudo chown ubuntu:ubuntu /opt/book-marketing
DB_PASSWORD="$(openssl rand -hex 16)Aa1"        # đạt chuẩn độ phức tạp của SQL Server, chỉ gồm chữ+số
JWT_SECRET="$(openssl rand -hex 48)"
REVALIDATE_SECRET="$(openssl rand -hex 24)"
IP_HASH_SALT="$(openssl rand -hex 16)"
ADMIN_PASSWORD="$(openssl rand -hex 8)Aa1"
```
Ghi `DB_PASSWORD` (và `BACKUP_S3_URI` nếu có) vào `/opt/book-marketing/deploy/.env.db` (`chmod 600`). Ghi toàn bộ thông tin đăng nhập vào `/home/ubuntu/book-marketing-credentials.txt` (`chmod 600`).

**Bước 5 — Clone code & khởi động SQL Server.**
```bash
git clone <GIT_REPO_URL> /opt/book-marketing   # nếu thư mục đã có thì git pull
bash /opt/book-marketing/deploy/scripts/start-db.sh
```
Verify: `docker ps` thấy `sqlserver` trạng thái Up; `ss -ltnp | grep 1433` chỉ hiển thị `127.0.0.1:1433`; từ máy ngoài (hoặc kiểm tra bằng `nc -zv <PUBLIC_IP> 1433`) **không** kết nối được.

**Bước 6 — Tạo file môi trường (Phụ lục A).** `backend/.env` và `frontend/.env.production`, `chmod 600`. Nếu chưa có SSL thì tạm đặt `COOKIE_SECURE=false` (nhớ đổi lại `true` ở bước 13).

**Bước 7 — Build & migrate & seed backend.**
```bash
cd /opt/book-marketing/backend
export NODE_OPTIONS=--max-old-space-size=1536
npm ci
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run build
```
Verify: `migrate deploy` báo áp dụng migration, không lỗi; seed in ra "admin created" (hoặc "admin exists").

**Bước 8 — Chạy backend.**
```bash
pm2 start /opt/book-marketing/deploy/ecosystem.config.js --only book-backend
```
Verify: `curl -s http://127.0.0.1:5000/api/health` trả `{"status":"ok","db":"up"}`; `curl -s "http://127.0.0.1:5000/api/books"` trả danh sách sách mẫu.

**Bước 9 — Build & chạy frontend** (sau khi `frontend/.env.production` đã có).
```bash
cd /opt/book-marketing/frontend
export NODE_OPTIONS=--max-old-space-size=1536
npm ci && npm run build
pm2 start /opt/book-marketing/deploy/ecosystem.config.js --only book-frontend
```
Verify: `curl -sI http://127.0.0.1:3000/` trả `200`.

**Bước 10 — Nginx.**
```bash
sudo cp deploy/nginx/bm-proxy.conf /etc/nginx/snippets/bm-proxy.conf
sudo sed "s/DOMAIN/<DOMAIN_THAT>/g" deploy/nginx/bookmarketing.conf | sudo tee /etc/nginx/sites-available/bookmarketing
sudo ln -sf /etc/nginx/sites-available/bookmarketing /etc/nginx/sites-enabled/bookmarketing
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```
Verify: `curl -sI -H "Host: <DOMAIN>" http://127.0.0.1/` trả `200`; `curl -s -o /dev/null -w "%{http_code}" -H "Host: <DOMAIN>" http://127.0.0.1/internal/revalidate` trả `404`.

**Bước 11 — PM2 tự khởi động sau reboot.**
```bash
pm2 save
pm2 startup systemd -u ubuntu --hp /home/ubuntu   # lệnh này IN RA một dòng "sudo env PATH=... pm2 startup ..."; PHẢI chạy dòng đó
pm2 save
pm2 install pm2-logrotate
```
Verify: `systemctl status pm2-ubuntu` là `active`. (Khuyến nghị: reboot thử một lần và kiểm tra `pm2 status` tự lên cùng container `sqlserver`.)

**Bước 12 — Cron backup.** Thêm cron ở mục 7.2. Verify: chạy tay `bash deploy/scripts/backup-db.sh`, thấy file `.bak.gz` > 0 byte.

**Bước 13 — Domain & SSL.** Chỉ chạy khi `dig +short <DOMAIN>` trả về đúng Elastic IP của EC2 (nếu chưa, bỏ qua bước này, báo lại cho chủ dự án và để site chạy HTTP tạm thời).
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d <DOMAIN> -d www.<DOMAIN> -m <CERT_EMAIL> --agree-tos --no-eff-email --redirect -n
```
Sau đó: đặt `COOKIE_SECURE=true` trong `backend/.env`, `pm2 reload book-backend --update-env`, thêm HSTS vào khối 443, `sudo nginx -t && sudo systemctl reload nginx`. Verify: `curl -sI https://<DOMAIN>/` trả `200`; `sudo certbot renew --dry-run` thành công.

**Bước 14 — Nghiệm thu cuối (Mục 8) và xuất báo cáo bàn giao.**

---

## 8. NGHIỆM THU & ĐỊNH NGHĨA HOÀN THÀNH

### 8.1 Kiểm tra bằng lệnh (trên server, sau Bước 13)

| # | Lệnh | Kỳ vọng |
|---|---|---|
| 1 | `curl -sI https://DOMAIN/` | `200`, có HSTS |
| 2 | `curl -sI http://DOMAIN/` | `301` sang HTTPS |
| 3 | `curl -s https://DOMAIN/api/health` | `{"status":"ok","db":"up"}` |
| 4 | `curl -s https://DOMAIN/api/books` | Có sách; **không** có trường `affiliateUrl` |
| 5 | `curl -s -o /dev/null -w "%{http_code}" https://DOMAIN/api/admin/books` | `401` |
| 6 | `curl -sI https://DOMAIN/go/1` | `302` + `Location` là link affiliate; có thêm 1 dòng trong `ClickEvents` |
| 7 | `curl -s -o /dev/null -w "%{http_code}" https://DOMAIN/internal/revalidate` | `404` |
| 8 | `curl -s https://DOMAIN/sitemap.xml` và `/robots.txt` | Hợp lệ, có URL sách/bài viết |
| 9 | `nc -zv <PUBLIC_IP> 1433` (từ máy ngoài) | Từ chối/timeout |
| 10 | `pm2 status` | 2 tiến trình `online` |
| 11 | `free -h` | RAM còn trống > 500 MiB khi nhàn rỗi |

### 8.2 Kiểm tra chức năng (thủ công hoặc Playwright)

1. Đăng nhập admin bằng tài khoản seed; sai mật khẩu bị từ chối. Cookie có `HttpOnly; Secure; SameSite=Lax` (kiểm tra qua DevTools).
2. Tạo sách mới + upload bìa + 2 link affiliate + xuất bản → **trong vòng vài giây** trang `/sach` và `/sach/<slug>` hiển thị sách mới (chứng minh revalidate hoạt động).
3. Bấm nút mua trên trang sách → mở đúng trang Shopee/Tiki; `ClickEvents` tăng 1; dashboard hiển thị.
4. Gửi form lead (có tick đồng ý) → thấy toast thành công và bản ghi ở `/admin/leads`; thiếu tick đồng ý bị chặn; xuất CSV mở bằng Excel không lỗi dấu tiếng Việt.
5. Tài khoản MARKETING: thấy Sách/Blog/Leads, **không** thấy Người dùng/Cài đặt; gọi trực tiếp API người dùng nhận `403`.
6. Trang sách: viewer 3D hoạt động trên desktop; trên điện thoại hiển thị fallback 2D; bật "Reduce motion" thì không có chuyển động mạnh.
7. Dark/Light mode chuyển được và nhớ lựa chọn.
8. Lighthouse mobile (bản production) đạt chỉ tiêu 6.8 và SEO ≥ 95.
9. Reboot EC2: site tự lên lại (PM2 + Docker `--restart unless-stopped`).
10. Khôi phục thử: restore một file backup vào DB tạm để chắc chắn backup dùng được.

### 8.3 Báo cáo bàn giao của agent triển khai (bắt buộc)

URL site và admin; phiên bản Node/Next/Nest/Prisma/SQL Server thực tế; kết quả 8.1 và 8.2; `pm2 status`; đường dẫn file credentials; vị trí backup + kết quả backup thử; các điểm chưa hoàn thành hoặc cần chủ dự án làm tiếp (DNS, S3, IAM...).

---

## 9. CHECKLIST CHO BẠN KHI REVIEW SOURCE CODE

Các điểm AI hay sai, nên mở thẳng để kiểm tra:

1. `JwtAuthGuard`/`RolesGuard` là `APP_GUARD` toàn cục; mỗi endpoint public có `@Public()`; không có controller `/admin/*` nào thiếu `@Roles` khi cần.
2. Không có `$queryRawUnsafe`, không ghép chuỗi vào câu SQL.
3. API public **không** trả `affiliateUrl`, `passwordHash`, `ipHash`, hay bản ghi `DRAFT`.
4. Cookie đặt đủ `httpOnly`, `secure`, `sameSite`; `trust proxy` đã bật.
5. Upload: kiểm tra bằng `sharp`/magic bytes, có giới hạn dung lượng, tên file là UUID.
6. Nội dung HTML được sanitize **ở backend khi lưu**; frontend không `dangerouslySetInnerHTML` dữ liệu chưa qua sanitize.
7. Không có `localhost:5000` hay domain cứng trong code frontend; mọi lời gọi API dùng `/api` (client) hoặc `API_INTERNAL_URL` (server).
8. `generateStaticParams` trả `[]`; mọi `fetch` ở Server Component có `tags`/`revalidate`.
9. Viewer 3D nạp lười, có fallback, có `useReducedMotion`; admin không import three/lenis.
10. Không có enum Prisma, không có `onDelete: Restrict`, không có `mode: 'insensitive'`; `ClickEvent` không có FK.
11. `.env*` nằm trong `.gitignore`; repo chỉ có `.env.example`.
12. Migration nằm trong `prisma/migrations/` và được commit; không dùng `db push`.

---

## 10. LỘ TRÌNH THEO PHASE

| Phase | Công việc | Nghiệm thu |
|---|---|---|
| **0. Khởi tạo** | Scaffold backend/frontend, `.gitignore`, `README.md`, `DECISIONS.md`, `.env.example`, DB dev bằng Docker (cổng 1433 chỉ localhost; Mac chip M cần thêm `--platform linux/amd64`) | `npm run build` cả hai dự án chạy được |
| **1. Database** | `schema.prisma`, migration đầu, seed | `prisma migrate dev` + `db seed` chạy 2 lần liên tiếp không lỗi |
| **2. Backend** | Auth, RBAC, toàn bộ endpoint Mục 5.4, upload, tracking, revalidate, health, e2e test | `npm run test:e2e` xanh; Swagger đủ endpoint |
| **3. Frontend public** | Layout, theme, font, các trang Mục 6.3, API client, SEO, lead form | Duyệt được toàn bộ trang với dữ liệu seed; Lighthouse SEO ≥ 95 |
| **4. Admin** | Đăng nhập, menu theo vai trò, các màn hình CRUD, upload, dashboard | Chạy hết kịch bản 8.2 mục 1–5 ở local |
| **5. Animation & 3D** | Framer Motion, Lenis, viewer 3D + fallback, carousel | Kịch bản 8.2 mục 6–7; chỉ tiêu hiệu năng 6.8 |
| **6. Hoàn thiện** | Rà soát checklist Mục 9, sửa lỗi, tối ưu ảnh/JS, trang 404/500 | `tsc --noEmit` và `lint` sạch |
| **7. Triển khai** | Chạy Runbook 7.3 | Mục 8.1 và 8.2 đạt; có báo cáo bàn giao 8.3 |

---

## PHỤ LỤC A — FILE MÔI TRƯỜNG MẪU

**`backend/.env`** (prod)
```
NODE_ENV=production
HOST=127.0.0.1
PORT=5000
DATABASE_URL="sqlserver://127.0.0.1:1433;database=BookMarketingDB;user=sa;password=<DB_PASSWORD>;encrypt=true;trustServerCertificate=true"
JWT_SECRET=<JWT_SECRET>
JWT_EXPIRES_IN=8h
COOKIE_SECURE=true
SITE_URL=https://<DOMAIN>
FRONTEND_INTERNAL_URL=http://127.0.0.1:3000
REVALIDATE_SECRET=<REVALIDATE_SECRET>
IP_HASH_SALT=<IP_HASH_SALT>
STORAGE_DRIVER=s3
AWS_REGION=ap-southeast-2
S3_BUCKET=<S3_BUCKET>
S3_PUBLIC_BASE_URL=<S3_PUBLIC_BASE_URL>
S3_KEY_PREFIX=media
TURNSTILE_SECRET=
ADMIN_EMAIL=<ADMIN_EMAIL>
ADMIN_PASSWORD=<ADMIN_PASSWORD>
ADMIN_FULL_NAME=Administrator
```

**`frontend/.env.production`**
```
NEXT_PUBLIC_SITE_URL=https://<DOMAIN>
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_MEDIA_HOST=<host của S3_PUBLIC_BASE_URL, ví dụ bm-media.s3.ap-southeast-2.amazonaws.com>
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
API_INTERNAL_URL=http://127.0.0.1:5000/api
REVALIDATE_SECRET=<REVALIDATE_SECRET>
```

**`backend/.env` (dev, khác biệt chính)**
```
NODE_ENV=development
STORAGE_DRIVER=local
COOKIE_SECURE=false
SITE_URL=http://localhost:3000
FRONTEND_INTERNAL_URL=http://localhost:3000
```

**`deploy/.env.db`**
```
DB_PASSWORD=<DB_PASSWORD>
BACKUP_S3_URI=
```

---

## PHỤ LỤC B — THAY ĐỔI SO VỚI BẢN 2.0

| Hạng mục | Bản 2.0 | Bản 3.0 |
|---|---|---|
| Lựa chọn "A hoặc B" | NestJS/Express, Prisma/TypeORM, REST/GraphQL, S3/Cloudinary | Đã chốt một phương án |
| Affiliate | POST tracking + trả link | `GET /go/:id` redirect 302 + bảng `ClickEvents` |
| Prisma + SQL Server | `db push` "hoặc" `migrate`, SQL tay | Chỉ `migrate deploy`; schema Prisma; xử lý enum/Restrict/cascade của SQL Server |
| SQL Server | Chạy mặc định, mở cổng, không volume | `MSSQL_PID=Express`, giới hạn RAM, volume, bind `127.0.0.1`, backup định kỳ |
| API | Chưa có | Hợp đồng đầy đủ + ma trận RBAC |
| Cache | Chưa nói | ISR + revalidate theo tag qua endpoint nội bộ |
| SEO | Chỉ nhắc tới | Metadata, JSON-LD, sitemap, robots, `rel="sponsored"` |
| 3D/animation | Chưa kiểm soát hiệu năng | Nạp lười, fallback 2D, reduced-motion, ngân sách Core Web Vitals |
| Leads | 5 cột | Thêm `consent`, `source`, `status`, UTM, honeypot/Turnstile (đáp ứng Nghị định 13/2023) |
| Upload ảnh | "S3 tự tối ưu" (không đúng) | Backend dùng `sharp` → WebP + `next/image` AVIF/WebP |
| Triển khai | Lệnh rời, `/var/www` bằng sudo | Runbook có Verify, `/opt`, PM2 ecosystem, swap, Nginx headers, SSL đúng thứ tự, script deploy/backup |
