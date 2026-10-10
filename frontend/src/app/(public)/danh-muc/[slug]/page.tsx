import { notFound } from 'next/navigation';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { constructMetadata } from '@/lib/seo';
import { BookCard, BookCardItem } from '@/components/book/BookCard';
import { Compass, ChevronLeft } from 'lucide-react';

export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

interface CategoryDetail {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  bookCount: number;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const categories = await apiGet<CategoryDetail[]>('/categories', {
    tags: ['categories'],
  });
  const cat = (categories || []).find((c) => c.slug === slug);

  if (!cat) {
    return constructMetadata({ title: 'Không tìm thấy danh mục' });
  }

  return constructMetadata({
    title: `Sách ${cat.name}`,
    description: cat.description || `Tuyển tập các cuốn sách thuộc chủ đề ${cat.name}.`,
    canonicalPath: `/danh-muc/${cat.slug}`,
  });
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const [categories, booksRes] = await Promise.all([
    apiGet<CategoryDetail[]>('/categories', { tags: ['categories'] }),
    apiGet<{ items: BookCardItem[]; total: number }>(`/books?category=${slug}&pageSize=50`, {
      tags: ['books'],
    }),
  ]);

  const cat = (categories || []).find((c) => c.slug === slug);
  if (!cat) {
    notFound();
  }

  const items = booksRes?.items || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-foreground/60 text-left">
        <Link href="/" className="hover:text-foreground">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/sach" className="hover:text-foreground">
          Tủ sách
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium">{cat.name}</span>
      </nav>

      {/* Header */}
      <div className="text-left space-y-3 pb-6 border-b border-border/40">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C4103B]/10 text-[#C4103B] text-xs font-semibold uppercase tracking-wider">
          <Compass className="w-3.5 h-3.5" />
          <span>Danh Mục Sách</span>
        </div>
        <h1 className="font-serif font-bold text-3xl sm:text-4xl text-foreground">
          {cat.name}
        </h1>
        {cat.description && (
          <p className="text-sm md:text-base text-foreground/70 max-w-2xl">
            {cat.description}
          </p>
        )}
      </div>

      {/* Book Grid */}
      {items.length === 0 ? (
        <div className="text-center py-20 p-8 rounded-3xl bg-surface border border-border/50 max-w-md mx-auto space-y-3">
          <p className="font-serif text-lg text-foreground font-semibold">
            Chưa có cuốn sách nào trong danh mục này
          </p>
          <p className="text-xs text-foreground/60">
            Chúng tôi đang cập nhật các đầu sách mới cho chủ đề này.
          </p>
          <Link
            href="/sach"
            className="inline-flex items-center gap-1.5 mt-3 px-5 py-2.5 rounded-full bg-[#C4103B] text-white text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Quay lại tủ sách</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
