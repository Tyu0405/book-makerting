import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { constructMetadata } from '@/lib/seo';
import { formatDate } from '@/lib/utils';
import { Newspaper, ArrowRight, User } from 'lucide-react';

export const revalidate = 3600;

export async function generateMetadata() {
  return constructMetadata({
    title: 'Góc Bài Viết & Review Sách Hay',
    description:
      'Tổng hợp các bài phân tích, review sách chuyên sâu và bài học phát triển bản thân từ các chuyên gia.',
    canonicalPath: '/blog',
  });
}

interface ArticleItem {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  thumbnail: string;
  publishedAt?: string | null;
  author: {
    fullName: string;
  };
}

export default async function BlogIndexPage() {
  const articlesRes = await apiGet<{ items: ArticleItem[]; total: number }>(
    '/articles?pageSize=30',
    { tags: ['articles'] },
  );

  const items = articlesRes?.items || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C4103B]/10 text-[#C4103B] text-xs font-semibold uppercase tracking-wider">
          <Newspaper className="w-3.5 h-3.5" />
          <span>Góc Chia Sẻ Tri Thức</span>
        </div>
        <h1 className="font-serif font-bold text-3xl md:text-5xl text-foreground">
          Bài Viết &amp; Review Sách
        </h1>
        <p className="text-sm md:text-base text-foreground/70">
          Những góc nhìn đa chiều, đúc kết tinh túy từ các ấn phẩm kinh điển giúp bạn nâng tầm tư duy.
        </p>
      </div>

      {/* Articles Grid */}
      {items.length === 0 ? (
        <div className="text-center py-20 p-8 rounded-3xl bg-surface border border-border/50 max-w-md mx-auto space-y-3">
          <p className="font-serif text-lg text-foreground font-semibold">
            Chưa có bài viết nào
          </p>
          <p className="text-xs text-foreground/60">
            Các bài viết mới đang được biên tập và sẽ xuất bản sớm.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((art) => (
            <article
              key={art.id}
              className="group flex flex-col rounded-2xl bg-surface border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <Link
                href={`/blog/${art.slug}`}
                className="relative aspect-[16/10] overflow-hidden bg-surface-muted"
              >
                <img
                  src={art.thumbnail}
                  alt={art.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-3 text-left">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-foreground/60 uppercase tracking-wider mb-2">
                    <User className="w-3 h-3 text-[#C4103B]" />
                    <span>{art.author.fullName}</span>
                    {art.publishedAt && (
                      <>
                        <span>•</span>
                        <span>{formatDate(art.publishedAt)}</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-serif font-bold text-xl text-foreground group-hover:text-[#C4103B] transition-colors line-clamp-2">
                    <Link href={`/blog/${art.slug}`}>{art.title}</Link>
                  </h2>
                  {art.excerpt && (
                    <p className="text-xs text-foreground/70 line-clamp-3 mt-2 leading-relaxed">
                      {art.excerpt}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-border/40">
                  <Link
                    href={`/blog/${art.slug}`}
                    className="text-xs font-semibold text-[#C4103B] hover:underline inline-flex items-center gap-1.5"
                  >
                    <span>Đọc toàn bộ bài viết</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
