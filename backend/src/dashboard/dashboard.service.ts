import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const [totalBooks, totalArticles, newLeads, totalClicks30d, clicksByPlatformRaw] =
      await Promise.all([
        this.prisma.book.count(),
        this.prisma.article.count(),
        this.prisma.lead.count({ where: { status: 'NEW' } }),
        this.prisma.clickEvent.count({
          where: {
            createdAt: { gte: thirtyDaysAgo },
            isBot: false,
          },
        }),
        this.prisma.clickEvent.groupBy({
          by: ['platformName'],
          where: {
            createdAt: { gte: thirtyDaysAgo },
            isBot: false,
          },
          _count: {
            id: true,
          },
          orderBy: {
            _count: {
              id: 'desc',
            },
          },
        }),
      ]);

    // Top 10 books by click
    const topBooksRaw = await this.prisma.clickEvent.groupBy({
      by: ['bookId'],
      where: {
        createdAt: { gte: thirtyDaysAgo },
        isBot: false,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      // Lấy dư rồi lọc bỏ sách đã xoá ở dưới, để vẫn đủ 10 sách thật.
      take: 50,
    });

    const bookIds = topBooksRaw.map((b) => b.bookId);
    const booksInfo = await this.prisma.book.findMany({
      where: { id: { in: bookIds } },
      select: { id: true, title: true, slug: true, coverImage: true },
    });
    const bookMap = new Map(booksInfo.map((b) => [b.id, b]));

    // Bảng xếp hạng chỉ hiện sách còn tồn tại. ClickEvents cố ý không có khoá
    // ngoại (bảng log) nên khi xoá sách, log click cũ vẫn giữ book_id đã mất —
    // những dòng đó chỉ là dữ liệu thống kê, không phải sách, nên ẩn đi.
    const topBooks = topBooksRaw
      .filter((b) => bookMap.has(b.bookId))
      .slice(0, 10)
      .map((b) => {
        const book = bookMap.get(b.bookId)!;
        return {
          bookId: b.bookId,
          title: book.title,
          slug: book.slug,
          coverImage: book.coverImage,
          clicks: b._count.id,
        };
      });

    // Clicks grouped by day (30 days)
    // Lấy danh sách click theo ngày (dùng findMany hẹp hoặc lặp 30 ngày)
    const recentClicks = await this.prisma.clickEvent.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo },
        isBot: false,
      },
      select: {
        createdAt: true,
      },
    });

    const dailyMap = new Map<string, number>();
    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, 0);
    }

    for (const c of recentClicks) {
      const key = c.createdAt.toISOString().slice(0, 10);
      if (dailyMap.has(key)) {
        dailyMap.set(key, (dailyMap.get(key) || 0) + 1);
      }
    }

    const clicksByDay = Array.from(dailyMap.entries()).map(([date, count]) => ({
      date,
      count,
    }));

    const topPlatforms = clicksByPlatformRaw.map((p) => ({
      platformName: p.platformName,
      clicks: p._count.id,
    }));

    return {
      totalBooks,
      totalArticles,
      newLeads,
      totalClicks30d,
      clicksByDay,
      topBooks,
      topPlatforms,
    };
  }
}
