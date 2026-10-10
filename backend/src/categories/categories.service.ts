import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';
import { slugifyVietnamese } from '../common/utils/slugify';
import { RevalidateService } from '../revalidate/revalidate.service';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidateService: RevalidateService,
  ) {}

  async findPublic() {
    const categories = await this.prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      include: {
        _count: {
          select: {
            books: {
              where: {
                status: 'PUBLISHED',
                publishedAt: { lte: new Date() },
              },
            },
          },
        },
      },
    });

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      sortOrder: c.sortOrder,
      bookCount: c._count.books,
    }));
  }

  async findAllAdmin() {
    const categories = await this.prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      include: {
        _count: {
          select: { books: true },
        },
      },
    });

    return categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      sortOrder: c.sortOrder,
      totalBooks: c._count.books,
    }));
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });
    if (!category) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }
    return category;
  }

  async create(dto: CreateCategoryDto) {
    let slug = dto.slug ? slugifyVietnamese(dto.slug) : slugifyVietnamese(dto.name);
    if (!slug) slug = `danh-muc-${Date.now()}`;

    // Kiểm tra trùng slug
    const existing = await this.prisma.category.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const created = await this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        sortOrder: dto.sortOrder ?? 0,
      },
    });

    this.revalidateService.revalidateTags(['categories']);
    return created;
  }

  async update(id: number, dto: UpdateCategoryDto) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }

    let slug = existing.slug;
    if (dto.slug && dto.slug !== existing.slug) {
      slug = slugifyVietnamese(dto.slug);
      const duplicate = await this.prisma.category.findFirst({
        where: { slug, NOT: { id } },
      });
      if (duplicate) {
        throw new ConflictException('Đường dẫn tĩnh (slug) này đã được sử dụng');
      }
    } else if (dto.name && !dto.slug && dto.name !== existing.name) {
      // Giữ nguyên slug cũ trừ khi admin chỉ định slug mới
    }

    const updated = await this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.name ? { name: dto.name } : {}),
        slug,
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
      },
    });

    this.revalidateService.revalidateTags(['categories']);
    return updated;
  }

  async remove(id: number) {
    const existing = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { books: true } } },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy danh mục');
    }

    if (existing._count.books > 0) {
      throw new ConflictException(
        `Không thể xóa danh mục đang có ${existing._count.books} sách. Vui lòng chuyển sách sang danh mục khác trước.`,
      );
    }

    await this.prisma.category.delete({ where: { id } });
    this.revalidateService.revalidateTags(['categories']);
    return { ok: true, message: 'Đã xóa danh mục thành công' };
  }
}
