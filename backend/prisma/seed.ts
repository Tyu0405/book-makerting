import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // eslint-disable-next-line no-console
  console.log('--- Starting Idempotent Seeding ---');

  // 1. Roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'Quản trị viên toàn quyền hệ thống',
    },
  });

  const marketingRole = await prisma.role.upsert({
    where: { name: 'MARKETING' },
    update: {},
    create: {
      name: 'MARKETING',
      description: 'Nhân viên biên tập nội dung và tiếp thị',
    },
  });

  // 2. Initial Admin User
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@bookmarketing.local';
  const adminPassword = process.env.ADMIN_PASSWORD || '123';
  const adminFullName = process.env.ADMIN_FULL_NAME || 'Quản trị viên';

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  let adminUser;
  if (!existingAdmin) {
    adminUser = await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash,
        fullName: adminFullName,
        roleId: adminRole.id,
        isActive: true,
      },
    });
    // eslint-disable-next-line no-console
    console.log(`Created admin user: ${adminEmail} (password: ${adminPassword})`);
  } else {
    adminUser = await prisma.user.update({
      where: { id: existingAdmin.id },
      data: { passwordHash },
    });
    // eslint-disable-next-line no-console
    console.log(`Updated admin password for: ${adminEmail}`);
  }

  // 2b. Initial Marketing User (cho test phân quyền e2e)
  // Lấy email/mật khẩu từ env giống như admin: nếu hardcode mà DB đã có email
  // khác thì findUnique sẽ trượt và seed tạo thêm một user marketing trùng.
  const mktEmail =
    process.env.MARKETING_EMAIL || 'marketing@bookmarketing.local';
  const mktPassword = process.env.MARKETING_PASSWORD || 'Marketing123!';
  const mktFullName =
    process.env.MARKETING_FULL_NAME || 'Chuyên viên Marketing';
  const existingMkt = await prisma.user.findUnique({
    where: { email: mktEmail },
  });

  if (!existingMkt) {
    const mktHash = await bcrypt.hash(mktPassword, 12);
    await prisma.user.create({
      data: {
        email: mktEmail,
        passwordHash: mktHash,
        fullName: mktFullName,
        roleId: marketingRole.id,
        isActive: true,
      },
    });
    // eslint-disable-next-line no-console
    console.log(`Created marketing user: ${mktEmail}`);
  } else {
    // Không ghi đè mật khẩu của user đã tồn tại (khác với admin có chủ đích).
    // eslint-disable-next-line no-console
    console.log(`Marketing user already exists: ${mktEmail}`);
  }

  // 3. Categories (4 categories)
  const categoriesData = [
    {
      name: 'Phát triển bản thân',
      slug: 'phat-trien-ban-than',
      description: 'Sách rèn luyện tư duy, kỹ năng sống và định hình thói quen tích cực.',
      sortOrder: 1,
    },
    {
      name: 'Kinh doanh & Đầu tư',
      slug: 'kinh-doanh-dau-tu',
      description: 'Kiến thức kinh tế, khởi nghiệp, tài chính cá nhân và chiến lược kinh doanh.',
      sortOrder: 2,
    },
    {
      name: 'Tâm lý học',
      slug: 'tam-ly-hoc',
      description: 'Khám phá hành vi con người, tâm lý học nhận thức và cảm xúc.',
      sortOrder: 3,
    },
    {
      name: 'Kỹ năng lãnh đạo',
      slug: 'ky-nang-lanh-dao',
      description: 'Nghệ thuật dẫn dắt đội ngũ, tạo ảnh hưởng và xây dựng văn hóa tổ chức.',
      sortOrder: 4,
    },
  ];

  const categoryMap = new Map<string, number>();
  for (const cat of categoriesData) {
    const upserted = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categoryMap.set(cat.slug, upserted.id);
  }

  // 4. Books (6 books, published)
  const booksData = [
    {
      title: 'Tâm Lý Học Thành Công (Mindset)',
      slug: 'tam-ly-hoc-thanh-cong',
      author: 'Carol S. Dweck',
      publisher: 'NXB Trẻ',
      publishYear: 2023,
      pageCount: 420,
      isbn: '978-604-1-20001-1',
      coverImage: '/placeholders/cover-1.svg',
      backCoverImage: '/placeholders/back-cover-1.svg',
      shortDescription: 'Cuốn sách đột phá về tâm lý học tư duy cố định và tư duy phát triển làm thay đổi cách con người học tập và trưởng thành.',
      description: '<p>Tâm Lý Học Thành Công (Mindset) của giáo sư Carol S. Dweck là công trình nghiên cứu kinh điển về tâm lý học giáo dục và phát triển con người.</p><h3>Hai loại tư duy chính:</h3><ul><li><strong>Tư duy cố định (Fixed Mindset):</strong> Tin rằng năng lực là bẩm sinh, ngại đón nhận thử thách.</li><li><strong>Tư duy phát triển (Growth Mindset):</strong> Tin rằng trí tuệ và tài năng có thể rèn luyện thông qua sự kiên trì.</li></ul><p>Cuốn sách mang đến góc nhìn sâu sắc cho các bậc phụ huynh, giáo viên và nhà quản lý.</p>',
      isFeatured: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: 'Tâm Lý Học Thành Công - Carol S. Dweck | Book Marketing Hub',
      metaDescription: 'Đọc giới thiệu, review sách Tâm Lý Học Thành Công và mua ngay với giá tốt nhất trên Shopee, Tiki.',
      categoryId: categoryMap.get('tam-ly-hoc')!,
      links: [
        { platformName: 'Shopee', affiliateUrl: 'https://shopee.vn/product/12345/mindset', priceDisplay: 145000, sortOrder: 1 },
        { platformName: 'Tiki', affiliateUrl: 'https://tiki.vn/product/mindset-carol-dweck', priceDisplay: 152000, sortOrder: 2 },
      ],
      images: [
        { url: '/placeholders/page-1.svg', caption: 'Mục lục & Giới thiệu', sortOrder: 1 },
        { url: '/placeholders/page-2.svg', caption: 'Chương 1: Bản chất của hai loại tư duy', sortOrder: 2 },
      ],
    },
    {
      title: 'Nghĩ Giàu Và Làm Giàu (Think and Grow Rich)',
      slug: 'nghi-giau-va-lam-giau',
      author: 'Napoleon Hill',
      publisher: 'NXB Tổng Hợp TP.HCM',
      publishYear: 2022,
      pageCount: 396,
      isbn: '978-604-1-20002-2',
      coverImage: '/placeholders/cover-2.svg',
      backCoverImage: '/placeholders/back-cover-2.svg',
      shortDescription: 'Cẩm nang kinh điển về nguyên lý thành công và tư duy làm giàu được đúc kết qua phỏng vấn hơn 500 nhân vật kiệt xuất.',
      description: '<p>Nghĩ Giàu Và Làm Giàu là một trong những cuốn sách bán chạy nhất mọi thời đại về phát triển cá nhân và làm chủ tài chính.</p><p>Cuốn sách đúc kết 13 nguyên tắc thành công giúp bạn biến khát vọng thành hiện thực.</p>',
      isFeatured: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: 'Nghĩ Giàu Và Làm Giàu - Napoleon Hill | Đọc Review & Mua Sách',
      metaDescription: 'Khám phá 13 nguyên tắc làm giàu của Napoleon Hill trong cuốn sách kinh điển Nghĩ Giàu Và Làm Giàu.',
      categoryId: categoryMap.get('kinh-doanh-dau-tu')!,
      links: [
        { platformName: 'Shopee', affiliateUrl: 'https://shopee.vn/product/12345/think-and-grow-rich', priceDisplay: 110000, sortOrder: 1 },
        { platformName: 'Fahasa', affiliateUrl: 'https://fahasa.com/nghi-giau-lam-giau.html', priceDisplay: 118000, sortOrder: 2 },
      ],
      images: [
        { url: '/placeholders/page-1.svg', caption: 'Trang bìa lót', sortOrder: 1 },
        { url: '/placeholders/page-3.svg', caption: 'Nguyên tắc số 1: Khát vọng', sortOrder: 2 },
      ],
    },
    {
      title: 'Tư Duy Nhanh Và Chậm (Thinking, Fast and Slow)',
      slug: 'tu-duy-nhanh-va-cham',
      author: 'Daniel Kahneman',
      publisher: 'NXB Thế Giới',
      publishYear: 2021,
      pageCount: 610,
      isbn: '978-604-1-20003-3',
      coverImage: '/placeholders/cover-3.svg',
      backCoverImage: '/placeholders/back-cover-3.svg',
      shortDescription: 'Khám phá cơ chế nhận thức của bộ não với Hệ thống 1 (trực giác nhanh) và Hệ thống 2 (suy luận chậm, có ý thức).',
      description: '<p>Daniel Kahneman - nhà kinh tế học đoạt giải Nobel - dẫn dắt bạn qua những thiên kiến nhận thức và cạm bẫy tâm lý thường gặp trong việc ra quyết định.</p>',
      isFeatured: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: 'Tư Duy Nhanh Và Chậm - Daniel Kahneman',
      metaDescription: 'Hiểu rõ não bộ và cách đưa ra quyết định thông minh hơn với Tư Duy Nhanh Và Chậm.',
      categoryId: categoryMap.get('tam-ly-hoc')!,
      links: [
        { platformName: 'Tiki', affiliateUrl: 'https://tiki.vn/product/thinking-fast-and-slow', priceDisplay: 195000, sortOrder: 1 },
      ],
      images: [
        { url: '/placeholders/page-2.svg', caption: 'Hai hệ thống tư duy', sortOrder: 1 },
      ],
    },
    {
      title: 'Nguyên Tắc (Principles)',
      slug: 'nguyen-tac-principles',
      author: 'Ray Dalio',
      publisher: 'NXB Lao Động',
      publishYear: 2023,
      pageCount: 560,
      isbn: '978-604-1-20004-4',
      coverImage: '/placeholders/cover-4.svg',
      backCoverImage: '/placeholders/back-cover-4.svg',
      shortDescription: 'Những nguyên tắc sống và làm việc độc đáo giúp xây dựng quỹ đầu tư hàng đầu thế giới Bridgewater Associates.',
      description: '<p>Ray Dalio chia sẻ hệ thống nguyên tắc thực tiễn để giải quyết vấn đề, đưa ra quyết định độc lập và tạo lập văn hóa tổ chức minh bạch triệt để.</p>',
      isFeatured: false,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: 'Nguyên Tắc - Ray Dalio | Cẩm Nang Quản Trị & Cuộc Sống',
      metaDescription: 'Tìm hiểu những nguyên tắc sống và làm việc từ huyền thoại đầu tư Ray Dalio.',
      categoryId: categoryMap.get('ky-nang-lanh-dao')!,
      links: [
        { platformName: 'Shopee', affiliateUrl: 'https://shopee.vn/product/12345/principles-ray-dalio', priceDisplay: 240000, sortOrder: 1 },
      ],
      images: [
        { url: '/placeholders/page-3.svg', caption: 'Vòng lặp 5 bước hướng tới mục tiêu', sortOrder: 1 },
      ],
    },
    {
      title: 'Thói Quen Nguyên Tử (Atomic Habits)',
      slug: 'thoi-quen-nguyen-tu',
      author: 'James Clear',
      publisher: 'NXB Công Thương',
      publishYear: 2023,
      pageCount: 380,
      isbn: '978-604-1-20005-5',
      coverImage: '/placeholders/cover-5.svg',
      backCoverImage: '/placeholders/back-cover-5.svg',
      shortDescription: 'Phương pháp khoa học để xây dựng thói quen tốt và từ bỏ thói quen xấu bằng những thay đổi nhỏ 1% mỗi ngày.',
      description: '<p>Atomic Habits là cuốn sách hướng dẫn thực hành chi tiết dựa trên tâm lý học hành vi, giúp bạn đạt được kết quả phi thường từ những thay đổi cực nhỏ.</p>',
      isFeatured: true,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: 'Thói Quen Nguyên Tử - James Clear | Xây Dựng Thói Quen Nhỏ',
      metaDescription: 'Thay đổi 1% mỗi ngày để tạo nên bước ngoặt cuộc đời cùng Thói Quen Nguyên Tử.',
      categoryId: categoryMap.get('phat-trien-ban-than')!,
      links: [
        { platformName: 'Shopee', affiliateUrl: 'https://shopee.vn/product/12345/atomic-habits', priceDisplay: 135000, sortOrder: 1 },
        { platformName: 'Tiki', affiliateUrl: 'https://tiki.vn/product/atomic-habits-james-clear', priceDisplay: 142000, sortOrder: 2 },
      ],
      images: [
        { url: '/placeholders/page-4.svg', caption: 'Bốn quy luật thay đổi hành vi', sortOrder: 1 },
      ],
    },
    {
      title: 'Đắc Nhân Tâm (How to Win Friends and Influence People)',
      slug: 'dac-nhan-tam',
      author: 'Dale Carnegie',
      publisher: 'NXB Trẻ',
      publishYear: 2022,
      pageCount: 320,
      isbn: '978-604-1-20006-6',
      coverImage: '/placeholders/cover-6.svg',
      backCoverImage: '/placeholders/back-cover-6.svg',
      shortDescription: 'Nghệ thuật thu phục lòng người và giao tiếp ứng xử tinh tế được truyền qua nhiều thế hệ độc giả trên toàn cầu.',
      description: '<p>Đắc Nhân Tâm là tác phẩm kinh điển của Dale Carnegie về cách ứng xử, gây thiện cảm và truyền cảm hứng tích cực cho người xung quanh.</p>',
      isFeatured: false,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: 'Đắc Nhân Tâm - Dale Carnegie | Nghệ Thuật Thu Phục Lòng Người',
      metaDescription: 'Sách kinh điển về kỹ năng giao tiếp và tạo lập mối quan hệ sâu sắc trong cuộc sống.',
      categoryId: categoryMap.get('phat-trien-ban-than')!,
      links: [
        { platformName: 'Fahasa', affiliateUrl: 'https://fahasa.com/dac-nhan-tam.html', priceDisplay: 88000, sortOrder: 1 },
      ],
      images: [
        { url: '/placeholders/page-1.svg', caption: 'Lời tựa cuốn sách', sortOrder: 1 },
      ],
    },
  ];

  for (const b of booksData) {
    const { links, images, ...bookScalar } = b;
    const book = await prisma.book.upsert({
      where: { slug: b.slug },
      update: {
        ...bookScalar,
      },
      create: {
        ...bookScalar,
      },
    });

    // Delete existing links & images, then re-insert to guarantee idempotency
    await prisma.affiliateLink.deleteMany({ where: { bookId: book.id } });
    if (links && links.length > 0) {
      await prisma.affiliateLink.createMany({
        data: links.map((l) => ({ ...l, bookId: book.id })),
      });
    }

    await prisma.bookImage.deleteMany({ where: { bookId: book.id } });
    if (images && images.length > 0) {
      await prisma.bookImage.createMany({
        data: images.map((img) => ({ ...img, bookId: book.id })),
      });
    }
  }

  // 5. Banners (2 banners)
  const bannersData = [
    {
      title: 'Tâm Lý Học Thành Công - Tư Duy Thay Đổi Thế Giới',
      subtitle: 'Khám phá bí quyết kiến tạo sự nghiệp và làm chủ tương lai của Carol S. Dweck',
      imageUrl: '/placeholders/banner-1.svg',
      linkUrl: '/sach/tam-ly-hoc-thanh-cong',
      sortOrder: 1,
      isActive: true,
    },
    {
      title: 'Kho Tàng Tri Thức Quản Trị & Lãnh Đạo Xuất Sắc',
      subtitle: 'Đọc chọn lọc những tác phẩm định hình tư duy của những bộ óc vĩ đại nhất',
      imageUrl: '/placeholders/banner-2.svg',
      linkUrl: '/sach',
      sortOrder: 2,
      isActive: true,
    },
  ];

  for (const banner of bannersData) {
    const existing = await prisma.banner.findFirst({
      where: { title: banner.title },
    });
    if (existing) {
      await prisma.banner.update({
        where: { id: existing.id },
        data: banner,
      });
    } else {
      await prisma.banner.create({
        data: banner,
      });
    }
  }

  // 6. Articles (2 blog posts)
  const articlesData = [
    {
      title: '5 Bước Xây Dựng Tư Duy Phát Triển Trong Kỷ Nguyên AI',
      slug: '5-buoc-xay-dung-tu-duy-phat-trien-trong-ky-nguyen-ai',
      excerpt: 'Làm thế nào để không bị tụt lại phía sau khi trí tuệ nhân tạo phát triển vũ bão? Hãy bắt đầu bằng cách tái cấu trúc thói quen học tập của bạn.',
      thumbnail: '/placeholders/blog-1.svg',
      content: '<h2>1. Chấp nhận sự bất định là cơ hội</h2><p>Trí tuệ nhân tạo đang thay đổi cấu trúc công việc mỗi ngày. Người sở hữu tư duy phát triển sẽ không coi công nghệ là mối đe dọa, mà là trợ thủ đắc lực.</p><h2>2. Rèn luyện sự kiên trì có định hướng</h2><p>Kiên trì không có nghĩa là lặp lại sai lầm cũ, mà là sẵn sàng thử nghiệm phương pháp mới khi kết quả chưa như kỳ vọng.</p><h2>3. Đọc sâu thay vì lướt nhanh</h2><p>Đọc sách chuyên sâu giúp não bộ tạo lập liên kết tư duy logic mà mạng xã hội không thể mang lại.</p>',
      authorId: adminUser.id,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: '5 Bước Xây Dựng Tư Duy Phát Triển Trong Kỷ Nguyên AI',
      metaDescription: 'Bí quyết rèn luyện tư duy phát triển bền vững để thích nghi và vươn lên mạnh mẽ trong thời đại công nghệ số.',
    },
    {
      title: 'Tư Duy Cố Định và Tư Duy Phát Triển: Bạn Đang Thuộc Nhóm Nào?',
      slug: 'tu-duy-co-dinh-va-tu-duy-phat-trien',
      excerpt: 'Phân tích chi tiết các dấu hiệu phân biệt giữa Fixed Mindset và Growth Mindset trong công việc và cuộc sống thường nhật.',
      thumbnail: '/placeholders/blog-2.svg',
      content: '<h2>1. Thái độ trước những lời chỉ trích</h2><p>Người có tư duy cố định thường phản ứng tự vệ, trong khi người có tư duy phát triển xem đó là bài học quý báu để hoàn thiện bản thân.</p><h2>2. Cách nhìn nhận thành công của người khác</h2><p>Cảm thấy ghen tị hay lấy đó làm động lực và nguồn cảm hứng để học hỏi kinh nghiệm?</p><h2>3. Kết luận</h2><p>Tư duy không phải là bất biến. Bạn hoàn toàn có thể rèn luyện để chuyển đổi tư duy mỗi ngày.</p>',
      authorId: adminUser.id,
      status: 'PUBLISHED',
      publishedAt: new Date(),
      metaTitle: 'Tư Duy Cố Định vs Tư Duy Phát Triển | Đánh Giá Bản Thân',
      metaDescription: 'Khám phá bản thân bạn đang sở hữu loại tư duy nào và cách chuyển đổi để đạt được thành công bền vững.',
    },
  ];

  for (const article of articlesData) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: article,
      create: article,
    });
  }

  // 7. SiteSettings (Chuẩn Mục 4.2 TDD)
  const settingsData = [
    { key: 'site_name', value: 'Book Marketing Hub' },
    { key: 'tagline', value: 'Khơi Nguồn Cảm Hứng & Tinh Hoa Tri Thức Chọn Lọc' },
    { key: 'contact_email', value: 'contact@bookmarketing.vn' },
    { key: 'contact_phone', value: '0901234567' },
    { key: 'facebook_url', value: 'https://facebook.com/bookmarketinghub' },
    { key: 'default_og_image', value: '/placeholders/default-og.svg' },
    { key: 'footer_text', value: '© 2026 Book Marketing Hub. Nền tảng giới thiệu sách và tiếp thị liên kết chuyên nghiệp.' },
    { key: 'affiliate_disclosure', value: 'Lưu ý: Chúng tôi có thể nhận hoa hồng từ các đối tác liên kết (Shopee, Tiki, Fahasa...) khi bạn nhấn mua qua liên kết giới thiệu trên trang web này mà không làm tăng giá mua của bạn.' },
  ];

  for (const s of settingsData) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // eslint-disable-next-line no-console
  console.log('--- Idempotent Seeding Completed Successfully ---');
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
