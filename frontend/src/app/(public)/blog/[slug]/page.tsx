import { notFound } from 'next/navigation';
import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { constructMetadata, generateArticleSchema, serializeJsonLd } from '@/lib/seo';
import { formatDate } from '@/lib/utils';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { ChevronLeft, User, Calendar, BookOpen } from 'lucide-react';

export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

interface ArticleDetail {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  thumbnail: string;
  content: string;
  publishedAt?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  author: {
    fullName: string;
  };
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const article = await apiGet<ArticleDetail>(`/articles/${slug}`, {
    tags: [`article:${slug}`],
  });

  if (!article) {
    return constructMetadata({ title: 'Không tìm thấy bài viết' });
  }

  return constructMetadata({
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt || article.title,
    image: article.thumbnail,
    canonicalPath: `/blog/${article.slug}`,
    type: 'article',
  });
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await apiGet<ArticleDetail>(`/articles/${slug}`, {
    tags: [`article:${slug}`, 'articles'],
  });

  if (!article) {
    notFound();
  }

  const articleSchema = generateArticleSchema({
    title: article.title,
    slug: article.slug,
    thumbnail: article.thumbnail,
    excerpt: article.excerpt,
    authorName: article.author.fullName,
    publishedAt: article.publishedAt,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}
      />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-10 text-left">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-foreground/60">
          <Link href="/" className="hover:text-foreground">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-foreground">
            Bài viết
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-xs">
            {article.title}
          </span>
        </nav>

        {/* Article Header */}
        <div className="space-y-4">
          <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-foreground leading-tight">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-foreground/70 pb-4 border-b border-border/40">
            <div className="flex items-center gap-1.5 font-medium">
              <User className="w-4 h-4 text-[#C4103B]" />
              <span>{article.author.fullName}</span>
            </div>
            {article.publishedAt && (
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#C4103B]" />
                <span>{formatDate(article.publishedAt)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Featured Image */}
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden shadow-xl bg-surface-muted border border-border/50">
          <img
            src={article.thumbnail}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Table of Contents */}
        <TableOfContents htmlContent={article.content} />

        {/* Content */}
        <div
          className="blog-article-content prose dark:prose-invert max-w-none text-base leading-relaxed space-y-4"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Footer Navigation */}
        <div className="pt-8 border-t border-border/40 flex items-center justify-between">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-border/60 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Tất cả bài viết</span>
          </Link>
          <Link
            href="/sach"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C4103B] text-white text-xs font-semibold hover:bg-[#a50d31] transition-colors shadow"
          >
            <BookOpen className="w-4 h-4" />
            <span>Khám phá tủ sách</span>
          </Link>
        </div>
      </article>
    </>
  );
}
