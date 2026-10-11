import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateBookDto,
  UpdateBookDto,
  BookQueryDto,
  BookAdminQueryDto,
} from './dto/book.dto';
import { slugifyVietnamese } from '../common/utils/slugify';
import { sanitizeContent } from '../common/utils/sanitize';
import { RevalidateService } from '../revalidate/revalidate.service';

const publicBookListSelect = {
  id: true,
  slug: true,
  title: true,
  author: true,
  coverImage: true,
  shortDescription: true,
  isFeatured: true,
  category: {
    select: {
      name: true,
      slug: true,
    },
  },
};

const adminBookDetailSelect = {
  id: true,
  title: true,
  slug: true,
  author: true,
  publisher: true,
  publishYear: true,
  pageCount: true,
  isbn: true,
  coverImage: true,
  backCoverImage: true,
  model3dUrl: true,
  shortDescription: true,
  description: true,
  isFeatured: true,
  status: true,
  publishedAt: true,
  metaTitle: true,
  metaDescription: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  images: {
    orderBy: { sortOrder: 'asc' as const },
    select: {
      id: true,
      url: true,
      caption: true,
      sortOrder: true,
    },
  },
  links: {
    orderBy: { sortOrder: 'asc' as const },
    select: {
      id: true,
      platformName: true,
      affiliateUrl: true,
      priceDisplay: true,
      sortOrder: true,
      isActive: true,
    },
  },
};

@Injectable()
export class BooksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidateService: RevalidateService,
  ) {}

  async findPublic(query: BookQueryDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? query.limit ?? 12;
    const skip = (page - 1) * pageSize;
    const now = new Date();

    const where: Prisma.BookWhereInput = {
      status: 'PUBLISHED',
      publishedAt: { lte: now },
    };

    if (query.category) {
      where.category = { slug: query.category };
    }

    if (query.featured) {
      where.isFeatured = true;
    }

    if (query.q) {
      const q = query.q.trim();
      where.OR = [
        { title: { contains: q } },
        { author: { contains: q } },
      ];
    }

    const orderBy: Prisma.BookOrderByWithRelationInput =
      query.sort === 'title'
        ? { title: 'asc' }
        : { publishedAt: 'desc' };

    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        select: publicBookListSelect,
        skip,
        take: pageSize,
        orderBy,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
    };
  }

  async findBySlugPublic(slug: string) {
    const now = new Date();
    const book = await this.prisma.book.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
        publishedAt: { lte: now },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        author: true,
        publisher: true,
        publishYear: true,
        pageCount: true,
        isbn: true,
        coverImage: true,
        backCoverImage: true,
        model3dUrl: true,
        shortDescription: true,
        description: true,
        isFeatured: true,
        publishedAt: true,
        metaTitle: true,
        metaDescription: true,
        categoryId: true,
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        images: {
          orderBy: { sortOrder: 'asc' },
          select: {
            url: true,
            caption: true,
          },
        },
        // CẤM trả affiliateUrl ra API public! Chỉ trả id, platformName, priceDisplay
        links: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            platformName: true,
            priceDisplay: true,
          },
        },
      },
    });

    if (!book) {
      throw new NotFoundException('Không tìm thấy thông tin sách hoặc sách chưa được xuất bản');
    }

    // 4 sách liên quan cùng danh mục
    const related = await this.prisma.book.findMany({
      where: {
        categoryId: book.categoryId,
        status: 'PUBLISHED',
        publishedAt: { lte: now },
        NOT: { id: book.id },
      },
      select: publicBookListSelect,
      take: 4,
      orderBy: { publishedAt: 'desc' },
    });

    return {
      ...book,
      related,
    };
  }

  async findAllAdmin(query: BookAdminQueryDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? query.limit ?? 12;
    const skip = (page - 1) * pageSize;

    const where: Prisma.BookWhereInput = {};

    if (query.status && query.status !== 'ALL') {
      where.status = query.status;
    }

    if (query.category) {
      where.categoryId = query.category;
    }

    if (query.q) {
      const q = query.q.trim();
      where.OR = [
        { title: { contains: q } },
        { author: { contains: q } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          author: true,
          coverImage: true,
          status: true,
          isFeatured: true,
          publishedAt: true,
          createdAt: true,
          category: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              links: true,
              images: true,
            },
          },
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      items,
      data: items,
      total,
      page,
      pageSize,
      meta: {
        total,
        page,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    };
  }

  async findOneAdmin(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      select: adminBookDetailSelect,
    });
    if (!book) {
      throw new NotFoundException('Không tìm thấy sách');
    }
    return book;
  }

  async create(dto: CreateBookDto) {
    let slug = dto.slug ? slugifyVietnamese(dto.slug) : slugifyVietnamese(dto.title);
    if (!slug) slug = `sach-${Date.now()}`;

    // Kiểm tra trùng slug
    const existing = await this.prisma.book.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const description = sanitizeContent(dto.description);

    let publishedAt: Date | null = null;
    if (dto.status === 'PUBLISHED') {
      publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : new Date();
    } else if (dto.publishedAt) {
      publishedAt = new Date(dto.publishedAt);
    }

    const { images, links, ...scalarData } = dto;

    const created = await this.prisma.$transaction(async (tx) => {
      const newBook = await tx.book.create({
        data: {
          ...scalarData,
          slug,
          description,
          publishedAt,
          images: images && images.length > 0 ? { create: images } : undefined,
          links: links && links.length > 0 ? { create: links } : undefined,
        },
        select: adminBookDetailSelect,
      });
      return newBook;
    });

    this.revalidateService.revalidateTags(['books', `book:${created.slug}`, 'categories']);
    return created;
  }

  async update(id: number, dto: UpdateBookDto) {
    const current = await this.prisma.book.findUnique({ where: { id } });
    if (!current) {
      throw new NotFoundException('Không tìm thấy sách');
    }

    let slug = current.slug;
    if (dto.slug && dto.slug !== current.slug) {
      slug = slugifyVietnamese(dto.slug);
      const duplicate = await this.prisma.book.findFirst({
        where: { slug, NOT: { id } },
      });
      if (duplicate) {
        throw new ConflictException('Slug này đã tồn tại trên một cuốn sách khác');
      }
    }

    let publishedAt = current.publishedAt;
    if (dto.status === 'PUBLISHED' && !current.publishedAt && !dto.publishedAt) {
      publishedAt = new Date();
    } else if (dto.publishedAt) {
      publishedAt = new Date(dto.publishedAt);
    } else if (dto.status === 'DRAFT' && !dto.publishedAt) {
      // Giữ nguyên publishedAt hoặc cập nhật nếu có
    }

    const { images, links, ...scalarData } = dto;
    const description = dto.description ? sanitizeContent(dto.description) : undefined;

    const updated = await this.prisma.$transaction(async (tx) => {
      if (images !== undefined) {
        await tx.bookImage.deleteMany({ where: { bookId: id } });
        if (images.length > 0) {
          await tx.bookImage.createMany({
            data: images.map((img) => ({ ...img, bookId: id })),
          });
        }
      }

      if (links !== undefined) {
        await tx.affiliateLink.deleteMany({ where: { bookId: id } });
        if (links.length > 0) {
          await tx.affiliateLink.createMany({
            data: links.map((l) => ({ ...l, bookId: id })),
          });
        }
      }

      const book = await tx.book.update({
        where: { id },
        data: {
          ...scalarData,
          slug,
          ...(description !== undefined ? { description } : {}),
          publishedAt,
        },
        select: adminBookDetailSelect,
      });

      return book;
    });

    // Revalidate cả slug cũ và mới
    const tags = ['books', `book:${updated.slug}`, 'categories'];
    if (current.slug !== updated.slug) {
      tags.push(`book:${current.slug}`);
    }
    this.revalidateService.revalidateTags(tags);

    return updated;
  }

  async remove(id: number) {
    const book = await this.prisma.book.findUnique({ where: { id } });
    if (!book) {
      throw new NotFoundException('Không tìm thấy sách');
    }

    // BookImages và AffiliateLinks đã cascade sẵn ở tầng DB (ON DELETE CASCADE).
    // ClickEvents thì không: bảng log cố ý không có khoá ngoại nên không có gì
    // cascade, phải xoá tay — nếu không sẽ còn log click mồ côi trỏ tới sách đã
    // xoá (đúng lỗi hiện trên dashboard). Muốn giữ số liệu thì dùng trạng thái
    // ARCHIVED (ẩn) thay vì xoá.
    await this.prisma.$transaction([
      this.prisma.clickEvent.deleteMany({ where: { bookId: id } }),
      this.prisma.book.delete({ where: { id } }),
    ]);
    this.revalidateService.revalidateTags(['books', `book:${book.slug}`, 'categories']);
    return { ok: true, message: 'Đã xóa sách thành công' };
  }
}
