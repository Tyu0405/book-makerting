import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { constructMetadata } from '@/lib/seo';
import { BookCard, BookCardItem } from '@/components/book/BookCard';
import { BookSearchFilter } from '@/components/book/BookSearchFilter';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';

export async function generateMetadata() {
  return constructMetadata({
    title: 'Tủ Sách Tinh Hoa & Tuyển Chọn',
    description:
      'Danh sách trọn bộ các cuốn sách phát triển bản thân, tư duy, kinh doanh, tâm lý học bán chạy nhất.',
    canonicalPath: '/sach',
  });
}

interface CategoryOption {
  name: string;
  slug: string;
}

interface PageProps {
  searchParams: Promise<{
    category?: string;
    q?: string;
    page?: string;
  }>;
}

export default async function BooksPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const category = resolvedParams.category || '';
  const q = resolvedParams.q || '';
  const page = Number(resolvedParams.page || '1');
  const pageSize = 12;

  // Build query string
  const queryParams = new URLSearchParams();
  queryParams.set('page', String(page));
  queryParams.set('pageSize', String(pageSize));
  if (category) queryParams.set('category', category);
  if (q) queryParams.set('q', q);

  const [booksRes, categories] = await Promise.all([
    apiGet<{ items: BookCardItem[]; total: number; page: number; pageSize: number }>(
      `/books?${queryParams.toString()}`,
      { tags: ['books'] },
    ),
    apiGet<CategoryOption[]>('/categories', { tags: ['categories'] }),
  ]);

  const items = booksRes?.items || [];
  const total = booksRes?.total || 0;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8892E]/10 text-[#B8892E] text-xs font-semibold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Kho Tàng Tri Thức</span>
        </div>
        <h1 className="font-serif font-bold text-3xl md:text-5xl text-foreground">
          Tủ Sách Tuyển Chọn
        </h1>
        <p className="text-sm md:text-base text-foreground/70">
          Tuyển chọn những ấn phẩm xuất sắc nhất giúp nâng tầm tư duy và làm chủ cuộc đời.
        </p>
      </div>

      {/* Search and Filter */}
      <BookSearchFilter
        categories={categories || []}
        currentCategory={category}
        initialQuery={q}
      />

      {/* Book Grid */}
      {items.length === 0 ? (
        <div className="text-center py-20 p-8 rounded-3xl bg-surface border border-border/50 max-w-md mx-auto space-y-3">
          <p className="font-serif text-lg text-foreground font-semibold">
            Không tìm thấy cuốn sách nào phù hợp
          </p>
          <p className="text-xs text-foreground/60">
            Vui lòng thử tìm kiếm với từ khóa khác hoặc bỏ bộ lọc danh mục.
          </p>
          <Link
            href="/sach"
            className="inline-block mt-3 px-5 py-2 rounded-full bg-[#C4103B] text-white text-xs font-semibold"
          >
            Xem tất cả sách
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-8">
              {page > 1 ? (
                <Link
                  href={`/sach?${new URLSearchParams({
                    ...(category ? { category } : {}),
                    ...(q ? { q } : {}),
                    page: String(page - 1),
                  }).toString()}`}
                  className="p-2 rounded-full border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  aria-label="Trang trước"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Link>
              ) : null}

              <span className="text-xs font-medium text-foreground/70 px-4">
                Trang {page} / {totalPages}
              </span>

              {page < totalPages ? (
                <Link
                  href={`/sach?${new URLSearchParams({
                    ...(category ? { category } : {}),
                    ...(q ? { q } : {}),
                    page: String(page + 1),
                  }).toString()}`}
                  className="p-2 rounded-full border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  aria-label="Trang sau"
                >
                  <ChevronRight className="w-5 h-5" />
                </Link>
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  );
}
