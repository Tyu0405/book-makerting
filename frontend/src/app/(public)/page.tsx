import Link from 'next/link';
import { ArrowRight, BookOpen, Sparkles, TrendingUp, Compass, Award } from 'lucide-react';
import { apiGet } from '@/lib/api';
import {
  constructMetadata,
  generateWebSiteSchema,
  generateOrganizationSchema,
} from '@/lib/seo';
import { BookCard, BookCardItem } from '@/components/book/BookCard';
import { BannerCarousel, BannerItem } from '@/components/home/BannerCarousel';
import { LeadForm } from '@/components/book/LeadForm';

export const revalidate = 3600; // ISR 1 hour

export async function generateMetadata() {
  return constructMetadata({
    title: 'Trang Chủ',
    description:
      'Nền tảng giới thiệu sách hàng đầu - Khám phá tác phẩm kinh điển về Tâm lý học, Kinh doanh, Phát triển bản thân với trải nghiệm tương tác 3D.',
    canonicalPath: '/',
  });
}

interface CategoryItem {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  bookCount: number;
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

export default async function HomePage() {
  const [banners, booksRes, categories, articlesRes, settings] = await Promise.all([
    apiGet<BannerItem[]>('/banners', { tags: ['banners'] }),
    apiGet<{ items: BookCardItem[] }>('/books?featured=true&pageSize=6', {
      tags: ['books'],
    }),
    apiGet<CategoryItem[]>('/categories', { tags: ['categories'] }),
    apiGet<{ items: ArticleItem[] }>('/articles?pageSize=3', {
      tags: ['articles'],
    }),
    apiGet<Record<string, string>>('/settings/public', { tags: ['settings'] }),
  ]);

  const websiteSchema = generateWebSiteSchema();
  const organizationSchema = generateOrganizationSchema(
    settings?.contact_email,
    settings?.facebook_url,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      <div className="space-y-20 pb-20">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-12 md:pt-20 pb-16 md:pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Heading, Quote, CTAs */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C4103B]/10 border border-[#C4103B]/30 text-[#C4103B] dark:text-[#D8B35A] text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Khai phóng tư duy &amp; Định hình tương lai</span>
                </div>

                <h1 className="font-serif font-bold text-4xl sm:text-5xl lg:text-6xl text-foreground leading-[1.15] tracking-tight">
                  Tâm Lý Học <span className="text-[#C4103B]">Thành Công</span> &amp; Tinh Hoa Tri Thức
                </h1>

                <blockquote className="border-l-4 border-[#B8892E] pl-4 italic text-foreground/80 text-base md:text-lg font-light leading-relaxed">
                  &ldquo;Nếu bạn làm điều gì đó mình thực sự quan tâm, chính tầm nhìn sẽ thúc đẩy bạn vươn tới những giới hạn mới.&rdquo;
                </blockquote>

                <p className="text-foreground/70 text-sm md:text-base leading-relaxed max-w-xl">
                  Khám phá những cuốn sách thay đổi cuộc đời, review chuyên sâu, trải nghiệm lật sách 3D sống động và liên kết đặt mua chính hãng với giá tốt nhất.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href="/sach"
                    className="px-7 py-3.5 rounded-full bg-[#231F20] dark:bg-[#F2EDE3] hover:bg-black dark:hover:bg-white text-white dark:text-[#0E0D0B] font-semibold text-sm transition-all duration-300 hover:scale-105 shadow-xl flex items-center gap-2"
                  >
                    <BookOpen className="w-4 h-4 text-[#D8B35A]" />
                    <span>Khám phá tủ sách</span>
                  </Link>

                  <Link
                    href="/lien-he"
                    className="px-7 py-3.5 rounded-full border-2 border-[#231F20] dark:border-white/30 text-foreground hover:bg-black/5 dark:hover:bg-white/10 font-semibold text-sm transition-all flex items-center gap-2"
                  >
                    <span>Tư vấn chọn sách</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border/40">
                  <div>
                    <p className="font-serif font-bold text-2xl text-[#C4103B]">100%</p>
                    <p className="text-xs text-foreground/60">Sách tuyển chọn</p>
                  </div>
                  <div>
                    <p className="font-serif font-bold text-2xl text-[#B8892E]">3D View</p>
                    <p className="text-xs text-foreground/60">Trải nghiệm tương tác</p>
                  </div>
                  <div>
                    <p className="font-serif font-bold text-2xl text-foreground">Top Sàn</p>
                    <p className="text-xs text-foreground/60">Shopee, Tiki, Fahasa</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Visual Carousel */}
              <div className="lg:col-span-5">
                <BannerCarousel banners={banners || []} />
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED BOOKS SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-border/40 gap-4">
            <div>
              <div className="flex items-center gap-2 text-[#C4103B] text-xs font-semibold uppercase tracking-wider mb-2">
                <TrendingUp className="w-4 h-4" />
                <span>Tuyển tập được độc giả yêu thích</span>
              </div>
              <h2 className="font-serif font-bold text-3xl md:text-4xl text-foreground">
                Sách Nổi Bật Tuyển Chọn
              </h2>
            </div>
            <Link
              href="/sach?featured=true"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#B8892E] hover:text-[#C4103B] transition-colors"
            >
              <span>Xem tất cả sách nổi bật</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {(booksRes?.items || []).map((book, idx) => (
              <BookCard key={book.id} book={book} priority={idx === 0} />
            ))}
          </div>
        </section>

        {/* CATEGORIES SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8892E]/10 text-[#B8892E] text-xs font-semibold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              <span>Chủ đề phong phú</span>
            </div>
            <h2 className="font-serif font-bold text-3xl md:text-4xl text-foreground">
              Khám Phá Theo Danh Mục
            </h2>
            <p className="text-sm text-foreground/70">
              Tìm kiếm cuốn sách phù hợp nhất với giai đoạn và mục tiêu học tập của bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(categories || []).map((cat) => (
              <Link
                key={cat.id}
                href={`/danh-muc/${cat.slug}`}
                className="group p-6 rounded-2xl bg-surface border border-border/50 hover:border-[#C4103B]/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#231F20] dark:bg-white/10 flex items-center justify-center text-[#D8B35A] mb-4 group-hover:scale-110 group-hover:bg-[#C4103B] group-hover:text-white transition-all">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-lg text-foreground group-hover:text-[#C4103B] transition-colors">
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p className="text-xs text-foreground/60 line-clamp-2 mt-2 leading-relaxed">
                      {cat.description}
                    </p>
                  )}
                </div>
                <div className="pt-4 mt-4 border-t border-border/40 flex items-center justify-between text-xs text-foreground/60 font-medium">
                  <span>{cat.bookCount} cuốn sách</span>
                  <ArrowRight className="w-4 h-4 text-[#C4103B] group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* LATEST BLOG POSTS */}
        {articlesRes?.items && articlesRes.items.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-4 border-b border-border/40 gap-4">
              <div>
                <div className="flex items-center gap-2 text-[#C4103B] text-xs font-semibold uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Góc bài viết &amp; Tri thức</span>
                </div>
                <h2 className="font-serif font-bold text-3xl md:text-4xl text-foreground">
                  Bài Viết Mới Nhất
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#B8892E] hover:text-[#C4103B] transition-colors"
              >
                <span>Xem tất cả bài viết</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {articlesRes.items.map((art) => (
                <article
                  key={art.id}
                  className="group flex flex-col rounded-2xl bg-surface border border-border/50 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  <Link href={`/blog/${art.slug}`} className="relative aspect-[16/10] overflow-hidden bg-surface-muted">
                    <img
                      src={art.thumbnail}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </Link>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-[11px] font-medium text-foreground/50 uppercase tracking-wider">
                        Tác giả: {art.author.fullName}
                      </p>
                      <h3 className="font-serif font-bold text-lg text-foreground group-hover:text-[#C4103B] transition-colors line-clamp-2 mt-1">
                        <Link href={`/blog/${art.slug}`}>{art.title}</Link>
                      </h3>
                      {art.excerpt && (
                        <p className="text-xs text-foreground/70 line-clamp-2 mt-2 leading-relaxed">
                          {art.excerpt}
                        </p>
                      )}
                    </div>
                    <div className="pt-3 border-t border-border/40">
                      <Link
                        href={`/blog/${art.slug}`}
                        className="text-xs font-semibold text-[#B8892E] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Đọc tiếp</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* LEAD CAPTURE SECTION */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <LeadForm source="/" />
        </section>
      </div>
    </>
  );
}
