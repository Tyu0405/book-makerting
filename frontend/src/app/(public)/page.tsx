import Link from 'next/link';
import Image from 'next/image';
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

      <div className="space-y-16 md:space-y-20 pb-20">
        {/* HERO SECTION */}
        <section className="relative isolate overflow-hidden bg-[#C4103B] text-white">
          <div className="pointer-events-none absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute right-10 top-12 h-[28rem] w-[28rem] rounded-full border border-white/10" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div className="relative z-10 space-y-6 md:space-y-7 text-left">
                <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] uppercase text-white/90">
                  <span className="w-7 h-px bg-white/70" />
                  <span>Mở sách. Mở tư duy.</span>
                </div>

                <h1 className="font-sans font-bold text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.06] tracking-tight text-white">
                  Tâm Lý Học
                  <br />
                  Thành Công.
                </h1>

                <blockquote className="max-w-lg text-base md:text-lg leading-relaxed text-white/90">
                  &ldquo;Nếu bạn làm điều gì mình thực sự quan tâm, chính tầm nhìn sẽ thúc đẩy bạn.&rdquo;
                  <span className="block mt-2 text-xs font-medium text-white/65 not-italic">
                    — Carol S. Dweck
                  </span>
                </blockquote>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/sach"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#211F20] hover:bg-black text-white font-semibold text-sm transition-colors shadow-lg"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Đọc thử &amp; Đặt mua ngay</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/sach"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-white/65 text-white hover:bg-white/10 font-semibold text-sm transition-colors"
                  >
                    <span>Khám phá tủ sách</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <p className="flex items-center gap-2 pt-2 text-xs text-white/75">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  Một cuốn sách hay. Một góc nhìn mới. Một phiên bản tốt hơn.
                </p>
              </div>

              <div className="relative flex min-h-[320px] items-center justify-center md:min-h-[410px]">
                <div className="absolute right-[8%] top-[8%] text-[10px] font-medium tracking-[0.14em] text-white/65">
                  01 / MINDSET COLLECTION
                </div>
                {booksRes?.items?.[0] ? (
                  <>
                    <div className="absolute h-[280px] w-[280px] md:h-[360px] md:w-[360px] rounded-full border border-white/10" />
                    <div className="absolute h-[220px] w-[220px] md:h-[290px] md:w-[290px] rounded-full border border-white/10" />
                    <div className="relative h-[280px] w-[195px] md:h-[360px] md:w-[250px] rotate-[3deg] rounded-sm bg-white p-2 shadow-[24px_28px_50px_rgba(35,0,10,0.32)]">
                      <Image
                        src={booksRes.items[0].coverImage}
                        alt={booksRes.items[0].title}
                        fill
                        priority
                        sizes="(max-width: 768px) 195px, 250px"
                        className="object-cover"
                      />
                    </div>
                    <div className="absolute bottom-7 right-0 flex max-w-[210px] items-center gap-3 rounded-md bg-white px-4 py-3 text-[#211F20] shadow-xl md:bottom-10 md:right-2">
                      <Sparkles className="h-5 w-5 shrink-0 text-[#C4103B]" />
                      <div>
                        <p className="text-xs font-bold">Thay đổi tư duy</p>
                        <p className="mt-0.5 text-[10px] text-[#211F20]/60">
                          Khai mở tiềm năng của bạn
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  banners && banners.length > 0 ? (
                    <div className="w-full max-w-xl">
                      <BannerCarousel banners={banners} priority />
                    </div>
                  ) : (
                    <div className="relative flex h-[280px] w-[195px] rotate-[3deg] items-center justify-center rounded-sm bg-[#F8F5EF] text-[#211F20] shadow-[24px_28px_50px_rgba(35,0,10,0.32)] md:h-[360px] md:w-[250px]">
                      <div className="absolute inset-2 border border-[#C4103B]/20" />
                      <div className="relative px-6 text-center">
                        <BookOpen className="mx-auto mb-5 h-8 w-8 text-[#C4103B]" />
                        <p className="font-sans text-lg font-bold leading-snug md:text-2xl">
                          Mở sách.
                          <br />
                          Mở tư duy.
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto -mt-16 relative z-10 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 rounded-lg bg-surface shadow-lg border border-border/50 divide-y sm:divide-y-0 sm:divide-x divide-border/60">
            <div className="flex items-center gap-4 px-6 py-5">
              <BookOpen className="h-5 w-5 shrink-0 text-[#C4103B]" />
              <div>
                <p className="text-sm font-semibold text-foreground">Sách hay, được chọn lọc</p>
                <p className="mt-1 text-xs text-foreground/60">Tri thức giá trị cho hành trình của bạn</p>
              </div>
            </div>
            <div className="flex items-center gap-4 px-6 py-5">
              <Sparkles className="h-5 w-5 shrink-0 text-[#C4103B]" />
              <div>
                <p className="text-sm font-semibold text-foreground">Góc nhìn sâu sắc</p>
                <p className="mt-1 text-xs text-foreground/60">Review chân thực, truyền cảm hứng</p>
              </div>
            </div>
            <div className="flex items-center gap-4 px-6 py-5">
              <Award className="h-5 w-5 shrink-0 text-[#C4103B]" />
              <div>
                <p className="text-sm font-semibold text-foreground">Mua sách an tâm</p>
                <p className="mt-1 text-xs text-foreground/60">Kết nối với các nhà sách uy tín</p>
              </div>
            </div>
          </div>
        </section>

        {banners && banners.length > 0 && booksRes?.items?.[0] && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <BannerCarousel banners={banners} />
          </section>
        )}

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
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C4103B] hover:text-[#A80E34] transition-colors"
            >
              <span>Xem tất cả sách nổi bật</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {(booksRes?.items || []).map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>

        {/* CATEGORIES SECTION */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C4103B]/10 text-[#C4103B] text-xs font-semibold uppercase tracking-wider">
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
                  <div className="w-10 h-10 rounded-xl bg-[#211F20] dark:bg-white/10 flex items-center justify-center text-white mb-4 group-hover:scale-110 group-hover:bg-[#C4103B] group-hover:text-white transition-all">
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
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#C4103B] hover:text-[#A80E34] transition-colors"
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
                        className="text-xs font-semibold text-[#C4103B] hover:underline inline-flex items-center gap-1"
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
