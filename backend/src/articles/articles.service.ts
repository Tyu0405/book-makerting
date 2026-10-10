import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateArticleDto,
  UpdateArticleDto,
  ArticleQueryDto,
  ArticleAdminQueryDto,
} from './dto/article.dto';
import { slugifyVietnamese } from '../common/utils/slugify';
import { sanitizeContent } from '../common/utils/sanitize';
import { RevalidateService } from '../revalidate/revalidate.service';

const publicArticleListSelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  thumbnail: true,
  publishedAt: true,
  author: {
    select: {
      fullName: true,
    },
  },
};

@Injectable()
export class ArticlesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidateService: RevalidateService,
  ) {}

  async findPublic(query: ArticleQueryDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? query.limit ?? 12;
    const skip = (page - 1) * pageSize;
    const now = new Date();

    const where: Prisma.ArticleWhereInput = {
      status: 'PUBLISHED',
      publishedAt: { lte: now },
    };

    if (query.q) {
      where.title = { contains: query.q.trim() };
    }

    const [items, total] = await Promise.all([
      this.prisma.article.findMany({
        where,
        select: publicArticleListSelect,
        skip,
        take: pageSize,
        orderBy: { publishedAt: 'desc' },
      }),
      this.prisma.article.count({ where }),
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
    const article = await this.prisma.article.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
        publishedAt: { lte: now },
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        thumbnail: true,
        content: true,
        publishedAt: true,
        metaTitle: true,
        metaDescription: true,
        author: {
          select: {
            fullName: true,
          },
        },
      },
    });

    if (!article) {
      throw new NotFoundException('Không tìm thấy bài viết hoặc bài viết chưa được xuất bản');
    }

    return article;
  }

  async findAllAdmin(query: ArticleAdminQueryDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? query.limit ?? 12;
    const skip = (page - 1) * pageSize;

    const where: Prisma.ArticleWhereInput = {};

    if (query.status && query.status !== 'ALL') {
      where.status = query.status;
    }

    if (query.q) {
      where.title = { contains: query.q.trim() };
    }

    const [items, total] = await Promise.all([
      this.prisma.article.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          thumbnail: true,
          status: true,
          publishedAt: true,
          createdAt: true,
          author: {
            select: {
              fullName: true,
            },
          },
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.article.count({ where }),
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
    const article = await this.prisma.article.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
    });

    if (!article) {
      throw new NotFoundException('Không tìm thấy bài viết');
    }

    return article;
  }

  async create(dto: CreateArticleDto, authorId: string) {
    let slug = dto.slug ? slugifyVietnamese(dto.slug) : slugifyVietnamese(dto.title);
    if (!slug) slug = `bai-viet-${Date.now()}`;

    const existing = await this.prisma.article.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const content = sanitizeContent(dto.content);

    let publishedAt: Date | null = null;
    if (dto.status === 'PUBLISHED') {
      publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : new Date();
    } else if (dto.publishedAt) {
      publishedAt = new Date(dto.publishedAt);
    }

    const created = await this.prisma.article.create({
      data: {
        title: dto.title,
        slug,
        excerpt: dto.excerpt,
        thumbnail: dto.thumbnail,
        content,
        authorId,
        status: dto.status ?? 'DRAFT',
        publishedAt,
        metaTitle: dto.metaTitle,
        metaDescription: dto.metaDescription,
      },
    });

    this.revalidateService.revalidateTags(['articles', `article:${created.slug}`]);
    return created;
  }

  async update(id: number, dto: UpdateArticleDto) {
    const current = await this.prisma.article.findUnique({ where: { id } });
    if (!current) {
      throw new NotFoundException('Không tìm thấy bài viết');
    }

    let slug = current.slug;
    if (dto.slug && dto.slug !== current.slug) {
      slug = slugifyVietnamese(dto.slug);
      const duplicate = await this.prisma.article.findFirst({
        where: { slug, NOT: { id } },
      });
      if (duplicate) {
        throw new ConflictException('Slug này đã tồn tại trên một bài viết khác');
      }
    }

    let publishedAt = current.publishedAt;
    if (dto.status === 'PUBLISHED' && !current.publishedAt && !dto.publishedAt) {
      publishedAt = new Date();
    } else if (dto.publishedAt) {
      publishedAt = new Date(dto.publishedAt);
    }

    const content = dto.content ? sanitizeContent(dto.content) : undefined;

    const updated = await this.prisma.article.update({
      where: { id },
      data: {
        ...(dto.title ? { title: dto.title } : {}),
        slug,
        ...(dto.excerpt !== undefined ? { excerpt: dto.excerpt } : {}),
        ...(dto.thumbnail ? { thumbnail: dto.thumbnail } : {}),
        ...(content !== undefined ? { content } : {}),
        ...(dto.status ? { status: dto.status } : {}),
        publishedAt,
        ...(dto.metaTitle !== undefined ? { metaTitle: dto.metaTitle } : {}),
        ...(dto.metaDescription !== undefined ? { metaDescription: dto.metaDescription } : {}),
      },
    });

    const tags = ['articles', `article:${updated.slug}`];
    if (current.slug !== updated.slug) {
      tags.push(`article:${current.slug}`);
    }
    this.revalidateService.revalidateTags(tags);

    return updated;
  }

  async remove(id: number) {
    const current = await this.prisma.article.findUnique({ where: { id } });
    if (!current) {
      throw new NotFoundException('Không tìm thấy bài viết');
    }

    await this.prisma.article.delete({ where: { id } });
    this.revalidateService.revalidateTags(['articles', `article:${current.slug}`]);
    return { ok: true, message: 'Đã xóa bài viết thành công' };
  }
}
