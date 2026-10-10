# BACKEND RULES — Book Marketing Hub

> Áp dụng cho mọi thay đổi trong thư mục `backend/`.
> Tài liệu gốc: `TDD_Book_Marketing_Hub_v3.md`. Nếu quy tắc này mâu thuẫn với TDD, **TDD thắng**, và phải ghi mâu thuẫn vào `DECISIONS.md`.
> Từ khóa: **PHẢI** = bắt buộc, **CẤM** = không được làm, **NÊN** = mặc định, chỉ bỏ khi có lý do và ghi vào `DECISIONS.md`.

---

## 1. Stack cố định (không thay thế)

- Node.js 22 LTS, TypeScript `strict: true`.
- NestJS (bản stable mới nhất) + Express adapter. **Chỉ REST.**
- Prisma **6.x** (`prisma@^6`, `@prisma/client@^6`), provider `sqlserver`. CẤM nâng lên Prisma 7.
- SQL Server 2022 Express (Docker).
- Auth: `@nestjs/jwt` + `passport-jwt`, JWT lấy từ cookie HttpOnly, mật khẩu `bcryptjs` cost 12.
- Validate: `class-validator` + `class-transformer`.
- Bảo vệ: `helmet`, `@nestjs/throttler`, `cookie-parser`, `sanitize-html`.
- Ảnh: `sharp`. Storage: `@aws-sdk/client-s3` (prod) hoặc driver `local` (dev).
- Test: Jest + supertest.
- CẤM thêm: GraphQL, TypeORM, Mongoose, Redis, queue, microservice. Thêm thư viện khác chỉ khi bắt buộc và phải ghi lý do.

## 2. Cấu trúc thư mục

```
backend/src/
├─ main.ts
├─ app.module.ts
├─ common/
│  ├─ decorators/   public.decorator.ts, roles.decorator.ts, current-user.decorator.ts
│  ├─ guards/       jwt-auth.guard.ts, roles.guard.ts
│  ├─ filters/      all-exceptions.filter.ts
│  ├─ dto/          pagination-query.dto.ts
│  └─ utils/        slugify.ts, sanitize.ts, hash-ip.ts, paginate.ts
├─ prisma/          prisma.module.ts, prisma.service.ts
└─ <feature>/       <feature>.module.ts, .controller.ts, .service.ts, dto/
```

- Mỗi tính năng là một module riêng: `auth, users, categories, books, articles, leads, tracking, banners, settings, uploads, dashboard, revalidate, health`.
- Controller **chỉ**: nhận request, gọi service, trả kết quả. Không viết logic nghiệp vụ, không gọi Prisma trực tiếp trong controller.
- Service chứa logic nghiệp vụ và là nơi duy nhất gọi `PrismaService`.
- Module A cần dữ liệu của module B thì gọi qua service của B (import module + `exports`), không truy vấn thẳng bảng của B.
- Tách controller public và admin khi cùng tính năng: `books.controller.ts` (public, `/api/books`) và `books-admin.controller.ts` (`/api/admin/books`).

## 3. Quy ước đặt tên & code style

- File: `kebab-case` (`books-admin.controller.ts`). Class: `PascalCase`. Biến/hàm: `camelCase`. Hằng số: `UPPER_SNAKE_CASE`.
- DTO: `Create<Name>Dto`, `Update<Name>Dto` (dùng `PartialType` từ `@nestjs/swagger` hoặc `@nestjs/mapped-types`), `<Name>QueryDto`.
- Bảng/cột trong DB: tên bảng số nhiều PascalCase (`Books`), cột `snake_case`, ánh xạ bằng `@@map` / `@map`. Trong code TypeScript luôn dùng `camelCase`.
- CẤM `any`. Dùng `unknown` rồi thu hẹp kiểu, hoặc khai báo interface.
- CẤM `console.log`. Dùng `Logger` của Nest.
- Hàm service ≤ ~40 dòng; dài hơn thì tách hàm riêng.
- Không comment giải thích điều hiển nhiên; chỉ comment *vì sao* khi logic không rõ.
- Chạy `npm run lint` và `npx tsc --noEmit` trước mỗi lần commit; phải sạch lỗi.

## 4. Cấu hình ứng dụng (`main.ts`)

PHẢI có đủ:

```ts
const app = await NestFactory.create<NestExpressApplication>(AppModule);
app.set('trust proxy', 1);
app.setGlobalPrefix('api', {
  exclude: [{ path: 'go/:linkId', method: RequestMethod.GET }],
});
app.use(helmet());
app.use(cookieParser());
app.useBodyParser('json', { limit: '1mb' });
app.useGlobalPipes(
  new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
);
app.useGlobalFilters(new AllExceptionsFilter());
app.enableShutdownHooks();
if (process.env.NODE_ENV !== 'production') {
  // bật Swagger tại /api/docs
}
await app.listen(Number(process.env.PORT ?? 5000), process.env.HOST ?? '127.0.0.1');
```

- CẤM bật CORS ở production (cùng origin qua Nginx). Dev dùng proxy rewrite của Next.
- CẤM bật Swagger ở production.
- Đọc cấu hình qua `@nestjs/config` với schema kiểm tra (thiếu biến bắt buộc thì **dừng ngay khi khởi động**). CẤM đọc `process.env` rải rác trong code; chỉ đọc qua `ConfigService`.

## 5. Xác thực & phân quyền (deny-by-default)

- `JwtAuthGuard` và `RolesGuard` đăng ký là `APP_GUARD` toàn cục. Mọi route mặc định **cần đăng nhập**.
- Route công khai PHẢI gắn `@Public()`. Danh sách route công khai chỉ gồm các route ở TDD mục 5.4 (mục Public và Auth).
- Route chỉ ADMIN PHẢI gắn `@Roles('ADMIN')`. Ma trận quyền theo TDD mục 5.3.

```ts
// common/decorators/public.decorator.ts
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
```

- JWT lấy từ cookie `bm_token` (custom extractor trong `JwtStrategy`), **không** nhận token qua header hay query string.
- `JwtStrategy.validate` PHẢI nạp user từ DB và từ chối nếu `isActive = false`. Payload chỉ gồm `sub` và `role`.
- Cookie: `httpOnly: true`, `secure: COOKIE_SECURE`, `sameSite: 'lax'`, `path: '/'`, `maxAge` 8 giờ.
- Request ghi dữ liệu (POST/PATCH/PUT/DELETE): nếu có header `Origin` thì phải trùng `SITE_URL`, sai trả `403`.
- Đăng nhập sai trả `401` với thông báo chung ("Email hoặc mật khẩu không đúng"). CẤM tiết lộ email có tồn tại hay không.
- CẤM trả `passwordHash` trong bất kỳ response nào. Dùng `select` rõ ràng, không `include` toàn bộ user.
- Không cho admin tự xóa/vô hiệu hóa chính mình; không cho xóa hoặc hạ quyền admin cuối cùng.

## 6. Prisma + SQL Server

**Quy tắc schema** (xem schema đầy đủ ở TDD mục 4.2):
- CẤM `enum`. Dùng `String` + `@IsIn([...])` ở DTO.
- CẤM `onDelete: Restrict`. Dùng `NoAction` (hoặc `Cascade` khi hợp lý).
- Mỗi bảng con chỉ có **một** đường `Cascade` từ cha (SQL Server cấm nhiều đường cascade). Bảng log `ClickEvent` không có FK.
- Kiểu dữ liệu: chuỗi tiếng Việt dùng `@db.NVarChar(n)` / `@db.NVarChar(Max)`; thời gian dùng `@db.DateTime2`; chuỗi ASCII như slug dùng `@db.VarChar(n)`.
- Mọi cột dùng để lọc/sắp xếp/join PHẢI có `@@index`.

**Quy tắc migration:**
- CẤM viết SQL DDL tay. Mọi thay đổi schema qua `schema.prisma`.
- Dev: `npx prisma migrate dev --name <mo_ta_ngan>`. Prod: **chỉ** `npx prisma migrate deploy`.
- CẤM `prisma db push`, `prisma migrate reset` ngoài máy dev.
- PHẢI commit thư mục `prisma/migrations/`. CẤM sửa migration đã commit; cần đổi thì tạo migration mới.
- Seed phải **idempotent** (`upsert`), chạy 2 lần liên tiếp không lỗi.

**Quy tắc truy vấn:**
- CẤM `$queryRawUnsafe`, `$executeRawUnsafe`, và nối chuỗi vào SQL. Nếu bắt buộc dùng raw, chỉ dùng `Prisma.sql` có tham số.
- CẤM `mode: 'insensitive'` (SQL Server không hỗ trợ). Tìm kiếm dùng `contains`; việc không phân biệt hoa/thường và dấu do collation của DB đảm nhiệm.
- Luôn dùng `select` hoặc `include` hẹp. CẤM trả nguyên model khi có trường nhạy cảm hoặc nội bộ.
- Danh sách PHẢI phân trang và có `orderBy` xác định (SQL Server cần ORDER BY khi `skip/take`).
- Thao tác ghi nhiều bảng PHẢI trong `prisma.$transaction`. Ví dụ cập nhật sách cùng `images[]` và `links[]`: xóa cũ + tạo mới trong một transaction.
- Chống N+1: dùng `include` hoặc truy vấn gộp (`groupBy`, `findMany` với `in`), không lặp `await` trong vòng `for`.
- Khóa GUID có thể trả về chữ hoa: chuẩn hóa `toLowerCase()` khi so sánh. Dữ liệu công khai dùng `slug`, không lộ GUID.
- Thời gian lưu UTC. Backend không chuyển múi giờ.

```ts
// Ví dụ: cập nhật sách trong transaction
return this.prisma.$transaction(async (tx) => {
  await tx.bookImage.deleteMany({ where: { bookId: id } });
  await tx.affiliateLink.deleteMany({ where: { bookId: id } });
  return tx.book.update({
    where: { id },
    data: {
      ...scalar,
      images: { create: dto.images },
      links: { create: dto.links },
    },
    select: bookAdminSelect,
  });
});
```

## 7. DTO & validation

- Mọi input (body, query, param) PHẢI có DTO và decorator `class-validator`. CẤM dùng `@Body() body: any`.
- Param số dùng `ParseIntPipe`. Param slug kiểm tra regex `^[a-z0-9-]+$`.
- Chuỗi: `@IsString() @MaxLength(n)` khớp độ dài cột DB. `@Transform(({ value }) => value?.trim())` cho chuỗi người dùng nhập.
- URL: `@IsUrl({ protocols: ['http', 'https'], require_protocol: true })`. Email: `@IsEmail()`. Trạng thái: `@IsIn(['DRAFT', 'PUBLISHED'])`.
- Số điện thoại VN: `@Matches(/^(\+?84|0)\d{9,10}$/)`.
- Query phân trang dùng chung `PaginationQueryDto`: `page` ≥ 1 (mặc định 1), `pageSize` 1–50 (mặc định 12).
- Response danh sách luôn dạng `{ items, total, page, pageSize }`.
- Mảng lồng nhau (`images[]`, `links[]`) phải có `@ValidateNested({ each: true })` + `@Type(() => ...)` và `@ArrayMaxSize`.

## 8. Quy ước API

- Tiền tố `/api`, trừ `GET /go/:linkId`. Danh sách endpoint theo TDD mục 5.4; **không tự thêm endpoint ngoài TDD** mà không ghi `DECISIONS.md`.
- Mã trạng thái: `200` đọc/cập nhật, `201` tạo mới, `204` xóa thành công, `400` sai dữ liệu, `401` chưa đăng nhập, `403` thiếu quyền, `404` không tìm thấy, `409` trùng/đang được sử dụng, `429` quá tần suất.
- Lỗi luôn dạng `{ statusCode, message, errors? }`. Thông báo hiển thị cho người dùng bằng tiếng Việt.
- `AllExceptionsFilter` ánh xạ lỗi Prisma: `P2002` → `409` ("Giá trị đã tồn tại"), `P2025` → `404`, `P2003` → `409` ("Đang được sử dụng"). Lỗi không lường trước → `500` với thông báo chung. **CẤM** trả stack trace hoặc nội dung lỗi DB ra ngoài.
- Endpoint công khai chỉ trả bản ghi `status = 'PUBLISHED'` và `publishedAt <= now`.
- API công khai **CẤM** trả: `affiliateUrl`, `passwordHash`, `ipHash`, `userAgent`, bản ghi `DRAFT`, GUID người dùng.
- Slug: tự sinh từ tiêu đề bằng `slugify` tiếng Việt (`normalize('NFD')`, bỏ dấu, `đ/Đ → d`, chữ thường, ký tự lạ → `-`). Trùng thì thêm hậu tố `-2`, `-3`.
- Khi chuyển sang `PUBLISHED` mà `publishedAt` rỗng thì gán thời điểm hiện tại.

## 9. Bảo mật ở mức code

- `ThrottlerModule` toàn cục: 120 request/phút/IP. Ghi đè bằng `@Throttle`: `POST /api/auth/login` 5 lần/phút; `POST /api/leads` 5 lần/10 phút.
- Nội dung HTML (`Book.description`, `Article.content`) PHẢI qua `sanitize-html` **khi lưu**, với danh sách thẻ cho phép: `p, h2, h3, h4, ul, ol, li, strong, em, a, blockquote, img, br, hr, figure, figcaption, table, thead, tbody, tr, th, td`. `a` chỉ nhận `href` http/https/mailto và tự thêm `rel="noopener noreferrer"`.
- CẤM ghi log: mật khẩu, JWT, nội dung body của request, email/số điện thoại đầy đủ.
- CẤM hard-code bí mật, key, mật khẩu, domain vào code. Chỉ dùng biến môi trường.
- Mật khẩu: tối thiểu 10 ký tự khi tạo/đổi qua admin; băm bằng `bcryptjs` cost 12; CẤM so sánh mật khẩu bằng `===`.
- IP người dùng không lưu thô: `ipHash = sha256(ip + IP_HASH_SALT + yyyy-mm-dd)`.

## 10. Quy tắc theo tính năng

**Tracking affiliate — `GET /go/:linkId`**
1. Tìm link `isActive = true` thuộc sách `PUBLISHED`; không có thì `302` về `/`.
2. Ghi `ClickEvent` **không chờ** (fire-and-forget, bắt lỗi và chỉ log). Lỗi ghi click KHÔNG được làm hỏng redirect.
3. `isBot = true` nếu User-Agent khớp `/bot|crawl|spider|slurp|facebookexternalhit|preview|headless|monitor/i`.
4. Trả `302` tới `affiliateUrl` với `Cache-Control: no-store` và `X-Robots-Tag: noindex`.
5. Mọi số liệu click trong dashboard PHẢI loại `isBot = true`.

**Leads — `POST /api/leads`**
- `consent` PHẢI là `true`, ngược lại trả `400`. Lưu `consentAt` và `ipHash`.
- Trường `website` là honeypot: có giá trị thì trả `201 { ok: true }` nhưng KHÔNG lưu.
- Nếu có `TURNSTILE_SECRET` thì xác minh `turnstileToken` với Cloudflare; sai trả `400`.
- Export CSV: UTF-8 **có BOM**, thoát đúng dấu phẩy/xuống dòng/dấu nháy; chống CSV injection bằng cách thêm `'` trước ô bắt đầu bằng `= + - @`.

**Upload — `POST /api/admin/uploads`**
- Chỉ nhận field `file` và `folder ∈ {books, articles, banners, models}`.
- Ảnh (≤ 8 MB): kiểm tra nội dung thật bằng `sharp().metadata()` (không tin MIME/đuôi file do client gửi), `rotate()` theo EXIF, resize cạnh dài tối đa 2000 px, xuất WebP chất lượng 82.
- GLB (≤ 25 MB): kiểm tra 4 byte đầu là `glTF`.
- Khóa lưu: `media/{folder}/{yyyy}/{mm}/{uuid}.{ext}`, `Cache-Control: public, max-age=31536000, immutable`. CẤM dùng tên file gốc của người dùng làm tên lưu.
- Cài đặt qua `StorageService` (interface `put(key, buffer, contentType) → publicUrl`) với hai driver `s3`, `local`; chọn bằng `STORAGE_DRIVER`. Driver `local` chỉ cho dev.

**Revalidate cache frontend**
- Sau mọi thao tác tạo/sửa/xóa sách, danh mục, bài viết, banner, cài đặt: gọi `POST {FRONTEND_INTERNAL_URL}/internal/revalidate` với header `x-revalidate-secret`, body `{ tags: [...] }`.
- Không chờ kết quả, timeout 3 giây, lỗi chỉ log. Tag chuẩn: `books`, `book:{slug}`, `categories`, `articles`, `article:{slug}`, `banners`, `settings`. Đổi slug thì làm mới cả slug cũ và mới.

**Dashboard**
- Dùng `groupBy`/truy vấn gộp, không tải toàn bộ `ClickEvents` vào bộ nhớ.

**Health — `GET /api/health`**
- Chạy `SELECT 1` qua Prisma; trả `{ status: 'ok', db: 'up' }`, lỗi DB trả `503`.

## 11. Logging

- Dùng `Logger` của Nest. Mỗi request một dòng: `method path status ms`.
- Mức log: `error` (lỗi không lường trước), `warn` (lỗi gọi dịch vụ ngoài như revalidate/S3), `log` (sự kiện quan trọng), `debug` (chỉ dev).
- Production không log body, header `cookie`, hay dữ liệu cá nhân.

## 12. Kiểm thử

- Mỗi endpoint mới phải có ít nhất 1 test e2e (thành công) và 1 test lỗi (sai dữ liệu hoặc thiếu quyền).
- Bộ test bắt buộc tối thiểu (TDD mục 5.8):
  1. Đăng nhập đúng/sai.
  2. MARKETING gọi `/api/admin/users` → `403`.
  3. Gọi `/api/admin/books` không cookie → `401`.
  4. `/go/:id` trả `302` và tạo `ClickEvent`.
  5. `/api/leads` với honeypot không lưu; thiếu `consent` → `400`.
  6. `/api/books` không lộ `affiliateUrl` và không trả sách `DRAFT`.
- Test dùng database riêng (`BookMarketingDB_Test`), dọn dữ liệu giữa các test. CẤM chạy test trỏ vào database dev/prod.
- Lệnh `npm run test:e2e` phải xanh trước khi kết thúc mỗi phase.

## 13. Biến môi trường

- Mọi biến mới PHẢI được thêm vào `.env.example` (kèm mô tả ngắn) và vào schema kiểm tra cấu hình.
- CẤM commit `.env`. `.gitignore` phải chặn `.env*` trừ `.env.example`.
- Danh sách biến chuẩn: xem Phụ lục A của TDD.

## 14. Git & quy trình làm việc

- Chỉ nhánh `main`. Commit nhỏ, theo Conventional Commits bằng tiếng Anh: `feat(books): add admin CRUD`, `fix(auth): reject inactive users`, `chore(prisma): add index on Books.categoryId`.
- Mỗi commit phải build được (`npm run build`) và qua `lint`.
- Quyết định kỹ thuật lệch khỏi TDD hoặc quy tắc này: ghi vào `DECISIONS.md` (ngày, quyết định, lý do).

## 15. Checklist trước khi báo "xong" một tính năng

- [ ] Có DTO + validation đầy đủ cho mọi input.
- [ ] Route có đúng `@Public()` hoặc `@Roles(...)` theo ma trận quyền.
- [ ] Response không lộ trường nhạy cảm (`select` hẹp).
- [ ] Danh sách có phân trang + `orderBy` + index phù hợp.
- [ ] Ghi nhiều bảng đã bọc `$transaction`.
- [ ] Lỗi trả đúng mã trạng thái, thông báo tiếng Việt, không lộ stack.
- [ ] Đã gọi revalidate nếu thay đổi dữ liệu hiển thị ở frontend.
- [ ] Có test e2e (thành công + lỗi) và toàn bộ test xanh.
- [ ] `npm run lint`, `npx tsc --noEmit`, `npm run build` sạch.
- [ ] Biến môi trường mới đã vào `.env.example`.
- [ ] Migration mới đã được tạo và commit (nếu đổi schema).

## 16. Danh sách CẤM tổng hợp

`any` · `console.log` · SQL nối chuỗi / `$queryRawUnsafe` · `prisma db push` và `migrate reset` ngoài dev · `enum` Prisma · `onDelete: Restrict` · `mode: 'insensitive'` · trả `affiliateUrl`/`passwordHash` ra API · bật CORS hoặc Swagger ở production · hard-code bí mật · token qua header/query · log mật khẩu hoặc body · tin MIME/đuôi file khi upload · controller gọi Prisma trực tiếp · endpoint tự thêm ngoài TDD · thêm thư viện ngoài danh sách không ghi lý do · sửa migration đã commit · chạy test lên DB dev/prod.
