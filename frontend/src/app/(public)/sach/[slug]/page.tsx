import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShoppingCart,
  BookOpen,
  Calendar,
  Layers,
  Building2,
  Bookmark,
  ExternalLink,
} from 'lucide-react';
import { apiGet } from '@/lib/api';
import { constructMetadata, generateBookSchema } from '@/lib/seo';
import { formatVND } from '@/lib/utils';
import { BookCard, BookCardItem } from '@/components/book/BookCard';
import { LeadForm } from '@/components/book/LeadForm';

export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

interface BookDetail {
  id: number;
  slug: string;
  title: string;
  author: string;
  publisher?: string | null;
  publishYear?: number | null;
  pageCount?: number | null;
  isbn?: string | null;
  coverImage: string;
  backCoverImage?: string | null;
  model3dUrl?: string | null;
  shortDescription: string;
  description: string;
  isFeatured: boolean;
  publishedAt?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  categoryId: number;
  category: {
    name: string;
    slug: string;
  };
  images: {
    url: string;
    caption?: string | null;
  }[];
  links: {
    id: number;
    platformName: string;
    priceDisplay?: number | null;
  }[];
  related: BookCardItem[];
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const book = await apiGet<BookDetail>(`/books/${slug}`, {
    tags: [`book:${slug}`],
  });

  if (!book) {
    return constructMetadata({ title: 'Không tìm thấy sách' });
  }

  return constructMetadata({
    title: book.metaTitle || book.title,
    description: book.metaDescription || book.shortDescription,
    image: book.coverImage,
    canonicalPath: `/sach/${book.slug}`,
    type: 'book',
  });
}

export default async function BookDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [book, settings] = await Promise.all([
    apiGet<BookDetail>(`/books/${slug}`, { tags: [`book:${slug}`, 'books'] }),
    apiGet<Record<string, string>>('/settings/public', { tags: ['settings'] }),
  ]);

  if (!book) {
    notFound();
  }

  const bookSchema = generateBookSchema({
    title: book.title,
    author: book.author,
    slug: book.slug,
    coverImage: book.coverImage,
    isbn: book.isbn,
    publisher: book.publisher,
    publishedAt: book.publishedAt,
    shortDescription: book.shortDescription,
  });

  const affiliateDisclosure =
    settings?.affiliate_disclosure ||
    'Lưu ý: Chúng tôi có thể nhận hoa hồng từ các sàn liên kết khi bạn nhấn mua qua nút bên dưới mà không làm tăng giá thanh toán của bạn.';

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bookSchema) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-16">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-foreground/60">
          <Link href="/" className="hover:text-foreground">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/sach" className="hover:text-foreground">
            Tủ sách
          </Link>
          <span>/</span>
          <Link
            href={`/danh-muc/${book.category.slug}`}
            className="hover:text-foreground"
          >
            {book.category.name}
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-xs">
            {book.title}
          </span>
        </nav>

        {/* Top Section: Cover & Book Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: 2D Cover Poster (LCP) & Interactive 3D anchor */}
          <div className="lg:col-span-5 space-y-4">
            <div
              id="book-viewer-container"
              className="relative aspect-[3/4] w-full max-w-md mx-auto rounded-3xl overflow-hidden bg-surface-muted border border-border/60 shadow-2xl group"
            >
              <Image
                src={book.coverImage}
                alt={`Bìa sách ${book.title}`}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 450px"
                className="object-cover object-center group-hover:scale-102 transition-transform duration-500"
              />

              {book.isFeatured && (
                <div className="absolute top-4 left-4 bg-[#D8B35A] text-[#0E0D0B] text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow">
                  Sách Nổi Bật
                </div>
              )}
            </div>

            {/* Back cover & preview mini thumbs */}
            {book.images && book.images.length > 0 && (
              <div className="flex items-center justify-center gap-3 pt-2 overflow-x-auto pb-2">
                {book.images.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative w-16 h-20 rounded-lg overflow-hidden border border-border/50 hover:border-[#C4103B] transition-colors shrink-0 shadow-sm"
                  >
                    <Image
                      src={img.url}
                      alt={img.caption || `Trang xem thử ${idx + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Title, Metadata, Buying Links */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div>
              <Link
                href={`/danh-muc/${book.category.slug}`}
                className="inline-block bg-[#C4103B]/10 text-[#C4103B] text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider mb-3"
              >
                {book.category.name}
              </Link>
              <h1 className="font-serif font-bold text-3xl sm:text-4xl lg:text-5xl text-foreground leading-tight">
                {book.title}
              </h1>
              <p className="text-base text-foreground/80 mt-2 font-medium">
                Tác giả:{' '}
                <span className="text-[#B8892E] dark:text-[#D8B35A]">
                  {book.author}
                </span>
              </p>
            </div>

            {/* Book specs cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-surface border border-border/50 text-xs">
              {book.publisher && (
                <div className="space-y-1">
                  <div className="text-foreground/50 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>NXB</span>
                  </div>
                  <p className="font-semibold text-foreground truncate">
                    {book.publisher}
                  </p>
                </div>
              )}
              {book.publishYear && (
                <div className="space-y-1">
                  <div className="text-foreground/50 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Năm XB</span>
                  </div>
                  <p className="font-semibold text-foreground">
                    {book.publishYear}
                  </p>
                </div>
              )}
              {book.pageCount && (
                <div className="space-y-1">
                  <div className="text-foreground/50 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Số trang</span>
                  </div>
                  <p className="font-semibold text-foreground">
                    {book.pageCount} trang
                  </p>
                </div>
              )}
              {book.isbn && (
                <div className="space-y-1">
                  <div className="text-foreground/50 flex items-center gap-1">
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>ISBN</span>
                  </div>
                  <p className="font-semibold text-foreground font-mono">
                    {book.isbn}
                  </p>
                </div>
              )}
            </div>

            {/* Short summary */}
            <div className="border-l-4 border-[#C4103B] pl-4 py-1 text-sm text-foreground/80 leading-relaxed italic bg-black/5 dark:bg-white/5 rounded-r-xl">
              {book.shortDescription}
            </div>

            {/* Affiliate Buy Buttons (Mục 5.5: luôn trỏ tới /go/{id}) */}
            <div className="space-y-3 pt-2">
              <h2 className="font-serif font-bold text-lg text-foreground flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#C4103B]" />
                <span>Nơi Mua Sách Chính Hãng Với Giá Tốt Nhất:</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {book.links && book.links.length > 0 ? (
                  book.links.map((link) => (
                    <a
                      key={link.id}
                      href={`/go/${link.id}`}
                      target="_blank"
                      rel="sponsored nofollow noopener"
                      className="group flex items-center justify-between p-4 rounded-xl bg-[#231F20] dark:bg-[#17150F] hover:bg-[#C4103B] text-white transition-all duration-300 shadow-md hover:shadow-xl hover:scale-[1.02]"
                    >
                      <div className="text-left">
                        <span className="text-xs uppercase tracking-wider text-[#D8B35A] font-semibold block group-hover:text-white">
                          Mua tại {link.platformName}
                        </span>
                        {link.priceDisplay ? (
                          <span className="font-bold text-lg text-white">
                            {formatVND(link.priceDisplay)}
                          </span>
                        ) : (
                          <span className="text-xs text-white/80">
                            Xem giá ưu đãi
                          </span>
                        )}
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white/10 group-hover:bg-white group-hover:text-[#C4103B] flex items-center justify-center transition-colors">
                        <ExternalLink className="w-4 h-4" />
                      </div>
                    </a>
                  ))
                ) : (
                  <p className="text-xs text-foreground/60 italic">
                    Đang cập nhật liên kết mua sách chính hãng...
                  </p>
                )}
              </div>

              {/* Affiliate Disclosure near Buy buttons */}
              <p className="text-[11px] text-foreground/60 italic pt-1 leading-relaxed">
                {affiliateDisclosure}
              </p>
            </div>
          </div>
        </div>

        {/* Detailed Description */}
        <section className="p-8 md:p-12 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6 text-left">
          <div className="flex items-center gap-2 border-b border-border/40 pb-4">
            <BookOpen className="w-6 h-6 text-[#C4103B]" />
            <h2 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
              Giới Thiệu Nội Dung Chi Tiết
            </h2>
          </div>

          <div
            className="prose dark:prose-invert max-w-none text-sm md:text-base leading-relaxed space-y-4"
            dangerouslySetInnerHTML={{ __html: book.description }}
          />
        </section>

        {/* Sample Pages Preview */}
        {book.images && book.images.length > 0 && (
          <section className="space-y-6 text-left">
            <div className="border-b border-border/40 pb-4">
              <h2 className="font-serif font-bold text-2xl text-foreground">
                Xem Trước Các Trang Sách
              </h2>
              <p className="text-xs text-foreground/60 mt-1">
                Trích đoạn minh họa các chương quan trọng trong sách.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {book.images.map((img, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl overflow-hidden bg-surface border border-border/50 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="relative aspect-[3/4] w-full bg-surface-muted">
                    <Image
                      src={img.url}
                      alt={img.caption || `Trang xem trước ${idx + 1}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 300px"
                      className="object-cover"
                    />
                  </div>
                  {img.caption && (
                    <div className="p-3 text-xs text-center font-medium text-foreground/80">
                      {img.caption}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Lead Capture Form for this Book */}
        <section className="max-w-4xl mx-auto">
          <LeadForm
            source={`/sach/${book.slug}`}
            bookSlug={book.slug}
            title={`Đăng Ký Tư Vấn & Nhận Tóm Tắt "${book.title}"`}
            subtitle="Để lại email để nhận bản tóm tắt Mindmap các ý chính của cuốn sách và cập nhật các ưu đãi mới nhất."
          />
        </section>

        {/* Related Books */}
        {book.related && book.related.length > 0 && (
          <section className="space-y-8 text-left">
            <div className="border-b border-border/40 pb-4">
              <h2 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
                Sách Cùng Danh Mục &ldquo;{book.category.name}&rdquo;
              </h2>
              <p className="text-xs text-foreground/60 mt-1">
                Những tác phẩm khác có thể bạn cũng quan tâm.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {book.related.map((relBook) => (
                <BookCard key={relBook.id} book={relBook} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
