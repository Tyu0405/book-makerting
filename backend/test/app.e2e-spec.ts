import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as supertestImport from 'supertest';
const request = ((supertestImport as unknown as { default?: unknown }).default || supertestImport) as unknown as typeof supertestImport;
import * as cookieParserImport from 'cookie-parser';
const cookieParser = (cookieParserImport as unknown as { default?: typeof cookieParserImport }).default || cookieParserImport;
import * as bcrypt from 'bcryptjs';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Book Marketing Hub - E2E Tests (Mục 5.8)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  let adminCookie: string;
  let marketingCookie: string;
  let activeLinkId: number;
  let publishedBookId: number;

  beforeAll(async () => {
    // Chỉ định DB test
    process.env.DATABASE_URL =
      'sqlserver://127.0.0.1:1433;database=BookMarketingDB_Test;user=sa;password=BookMarketing2026Pass123;encrypt=true;trustServerCertificate=true';
    process.env.JWT_SECRET = 'test-jwt-secret-key-that-is-at-least-48-characters-long';
    process.env.COOKIE_SECURE = 'false';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api', {
      exclude: [{ path: 'go/:linkId', method: 0 as unknown as import('@nestjs/common').RequestMethod }], // RequestMethod.GET
    });
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
    prisma = app.get<PrismaService>(PrismaService);

    // Dọn dẹp dữ liệu test cũ
    await prisma.clickEvent.deleteMany();
    await prisma.lead.deleteMany();
    await prisma.affiliateLink.deleteMany();
    await prisma.bookImage.deleteMany();
    await prisma.book.deleteMany();
    await prisma.category.deleteMany();
    await prisma.article.deleteMany();
    await prisma.user.deleteMany();
    await prisma.role.deleteMany();

    // 1. Tạo roles
    const adminRole = await prisma.role.create({
      data: { name: 'ADMIN', description: 'Admin' },
    });
    const mktRole = await prisma.role.create({
      data: { name: 'MARKETING', description: 'Marketing' },
    });

    // 2. Tạo users
    const hash = await bcrypt.hash('TestPass12345!', 12);
    const adminUser = await prisma.user.create({
      data: {
        email: 'admin@test.local',
        passwordHash: hash,
        fullName: 'Admin Test',
        roleId: adminRole.id,
        isActive: true,
      },
    });

    await prisma.user.create({
      data: {
        email: 'marketing@test.local',
        passwordHash: hash,
        fullName: 'Marketing Test',
        roleId: mktRole.id,
        isActive: true,
      },
    });

    // 3. Tạo category
    const cat = await prisma.category.create({
      data: {
        name: 'Kinh doanh',
        slug: 'kinh-doanh',
        sortOrder: 1,
      },
    });

    // 4. Tạo 1 sách PUBLISHED và 1 sách DRAFT
    const pubBook = await prisma.book.create({
      data: {
        title: 'Sách Đã Xuất Bản',
        slug: 'sach-da-xuat-ban',
        author: 'Tác Giả A',
        coverImage: '/placeholders/cover-1.svg',
        shortDescription: 'Mô tả ngắn',
        description: '<p>Mô tả chi tiết sách xuất bản</p>',
        status: 'PUBLISHED',
        publishedAt: new Date(Date.now() - 3600000), // 1 hour ago
        categoryId: cat.id,
      },
    });
    publishedBookId = pubBook.id;

    // Tạo link affiliate cho sách xuất bản
    const link = await prisma.affiliateLink.create({
      data: {
        bookId: pubBook.id,
        platformName: 'Shopee',
        affiliateUrl: 'https://shopee.vn/test-product-affiliate',
        priceDisplay: 120000,
        sortOrder: 1,
        isActive: true,
      },
    });
    activeLinkId = link.id;

    // Sách DRAFT
    await prisma.book.create({
      data: {
        title: 'Sách Bản Nháp Bí Mật',
        slug: 'sach-ban-nhap-bi-mat',
        author: 'Tác Giả B',
        coverImage: '/placeholders/cover-2.svg',
        shortDescription: 'Chưa xuất bản',
        description: '<p>Nội dung nháp</p>',
        status: 'DRAFT',
        categoryId: cat.id,
      },
    });

    // Lấy cookie của Admin
    const adminRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@test.local', password: 'TestPass12345!' });
    const cookies = adminRes.headers['set-cookie'];
    adminCookie = Array.isArray(cookies) ? cookies[0] : cookies;

    // Lấy cookie của Marketing
    const mktRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'marketing@test.local', password: 'TestPass12345!' });
    const mktCookies = mktRes.headers['set-cookie'];
    marketingCookie = Array.isArray(mktCookies) ? mktCookies[0] : mktCookies;
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await app.close();
  });

  // TEST 1: Đăng nhập đúng/sai
  describe('Test 1: Đăng nhập đúng và sai', () => {
    it('Đăng nhập sai mật khẩu phải trả về 401 và không trả token', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'admin@test.local', password: 'WrongPassword999!' });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Email hoặc mật khẩu không chính xác');
      expect(res.headers['set-cookie']).toBeUndefined();
    });

    it('Đăng nhập đúng trả về 200, thông tin user và cookie HttpOnly bm_token', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'admin@test.local', password: 'TestPass12345!' });

      expect(res.status).toBe(200);
      expect(res.body.email).toBe('admin@test.local');
      expect(res.body.role).toBe('ADMIN');
      expect(res.headers['set-cookie']).toBeDefined();
      const cookieStr = res.headers['set-cookie'][0];
      expect(cookieStr).toContain('bm_token=');
      expect(cookieStr.toLowerCase()).toContain('httponly');
    });
  });

  // TEST 2: Phân quyền - MARKETING gọi /api/admin/users nhận 403
  describe('Test 2: RBAC - Quyền truy cập API Quản lý Người dùng', () => {
    it('Tài khoản MARKETING gọi /api/admin/users phải nhận về 403 Forbidden', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/admin/users')
        .set('Cookie', marketingCookie);

      expect(res.status).toBe(403);
    });

    it('Tài khoản ADMIN gọi /api/admin/users phải thành công 200', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/admin/users')
        .set('Cookie', adminCookie);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // TEST 3: Không có cookie gọi /api/admin/books nhận 401
  describe('Test 3: Deny-by-default - Endpoint quản trị yêu cầu xác thực', () => {
    it('Gọi /api/admin/books mà không có cookie xác thực phải nhận về 401 Unauthorized', async () => {
      const res = await request(app.getHttpServer()).get('/api/admin/books');

      expect(res.status).toBe(401);
    });
  });

  // TEST 4: Tracking /go/:linkId trả 302 và tạo ClickEvent
  describe('Test 4: Tracking Affiliate Redirect & Event Logging', () => {
    it('GET /go/:linkId phải redirect 302 đến affiliateUrl và tạo ClickEvent trong database', async () => {
      const initialClicks = await prisma.clickEvent.count({
        where: { linkId: activeLinkId },
      });

      const res = await request(app.getHttpServer())
        .get(`/go/${activeLinkId}`)
        .set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0');

      expect(res.status).toBe(302);
      expect(res.headers.location).toBe('https://shopee.vn/test-product-affiliate');
      expect(res.headers['cache-control']).toBe('no-store');
      expect(res.headers['x-robots-tag']).toBe('noindex');

      // Chờ một chút vì ClickEvent ghi không chặn (fire-and-forget)
      await new Promise((resolve) => setTimeout(resolve, 300));

      const newClicks = await prisma.clickEvent.count({
        where: { linkId: activeLinkId },
      });
      expect(newClicks).toBe(initialClicks + 1);
    });
  });

  // TEST 5: Leads validation & honeypot
  describe('Test 5: Lead Submission - Consent và Honeypot', () => {
    it('Gửi form thiếu consent (hoặc consent=false) phải trả về 400', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/leads')
        .send({
          fullName: 'Khách Hàng A',
          email: 'khachhang@test.com',
          consent: false,
        });

      expect(res.status).toBe(400);
    });

    it('Gửi form có honeypot website phải trả về 201 { ok: true } nhưng KHÔNG lưu vào DB', async () => {
      const countBefore = await prisma.lead.count();

      const res = await request(app.getHttpServer())
        .post('/api/leads')
        .send({
          fullName: 'Spam Bot',
          email: 'bot@spammer.net',
          consent: true,
          website: 'http://spam-link.com',
        });

      expect(res.status).toBe(201);
      expect(res.body.ok).toBe(true);

      const countAfter = await prisma.lead.count();
      expect(countAfter).toBe(countBefore);
    });

    it('Gửi form hợp lệ phải lưu thành công vào cơ sở dữ liệu', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/leads')
        .send({
          fullName: 'Nguyễn Văn Đọc Sách',
          email: 'doc.sach@example.com',
          phoneNumber: '0912345678',
          consent: true,
          note: 'Quan tâm cuốn sách Tâm Lý Học',
        });

      expect(res.status).toBe(201);
      expect(res.body.ok).toBe(true);

      const createdLead = await prisma.lead.findFirst({
        where: { email: 'doc.sach@example.com' },
      });
      expect(createdLead).toBeDefined();
      expect(createdLead?.consent).toBe(true);
      expect(createdLead?.status).toBe('NEW');
    });
  });

  // TEST 6: Public Books API - Không lộ affiliateUrl và không trả sách DRAFT
  describe('Test 6: Bảo mật API Public Sách', () => {
    it('GET /api/books chỉ trả sách PUBLISHED, không chứa sách DRAFT', async () => {
      const res = await request(app.getHttpServer()).get('/api/books');

      expect(res.status).toBe(200);
      expect(res.body.items).toBeDefined();
      expect(Array.isArray(res.body.items)).toBe(true);

      const slugs = res.body.items.map((b: { slug: string }) => b.slug);
      expect(slugs).toContain('sach-da-xuat-ban');
      expect(slugs).not.toContain('sach-ban-nhap-bi-mat');
    });

    it('GET /api/books/:slug chi tiết tuyệt đối KHÔNG trả affiliateUrl', async () => {
      const res = await request(app.getHttpServer()).get('/api/books/sach-da-xuat-ban');

      expect(res.status).toBe(200);
      expect(res.body.links).toBeDefined();
      expect(res.body.links.length).toBeGreaterThan(0);

      // Kiểm tra mọi link trả về trong danh sách
      for (const l of res.body.links) {
        expect(l.id).toBeDefined();
        expect(l.platformName).toBe('Shopee');
        expect(l.affiliateUrl).toBeUndefined(); // Bắt buộc KHÔNG được lộ
      }
    });

    it('GET /api/books/:slug với sách DRAFT phải trả về 404', async () => {
      const res = await request(app.getHttpServer()).get('/api/books/sach-ban-nhap-bi-mat');

      expect(res.status).toBe(404);
    });
  });
});
