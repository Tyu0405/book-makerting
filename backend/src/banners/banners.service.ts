import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBannerDto, UpdateBannerDto } from './dto/banner.dto';
import { RevalidateService } from '../revalidate/revalidate.service';

@Injectable()
export class BannersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly revalidateService: RevalidateService,
  ) {}

  async findPublic() {
    return this.prisma.banner.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  async findAllAdmin() {
    return this.prisma.banner.findMany({
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
  }

  async findOneAdmin(id: number) {
    const banner = await this.prisma.banner.findUnique({ where: { id } });
    if (!banner) {
      throw new NotFoundException('Không tìm thấy banner');
    }
    return banner;
  }

  async create(dto: CreateBannerDto) {
    const created = await this.prisma.banner.create({
      data: {
        title: dto.title,
        subtitle: dto.subtitle,
        imageUrl: dto.imageUrl,
        linkUrl: dto.linkUrl,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
      },
    });

    this.revalidateService.revalidateTags(['banners']);
    return created;
  }

  async update(id: number, dto: UpdateBannerDto) {
    const existing = await this.prisma.banner.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy banner');
    }

    const updated = await this.prisma.banner.update({
      where: { id },
      data: dto,
    });

    this.revalidateService.revalidateTags(['banners']);
    return updated;
  }

  async remove(id: number) {
    const existing = await this.prisma.banner.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy banner');
    }

    await this.prisma.banner.delete({ where: { id } });
    this.revalidateService.revalidateTags(['banners']);
    return { ok: true, message: 'Đã xóa banner thành công' };
  }
}
