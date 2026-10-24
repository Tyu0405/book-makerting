import type { Metadata } from 'next';

export interface MetadataOptions {
  title?: string;
  description?: string;
  canonicalPath?: string;
  image?: string;
  type?: 'website' | 'article' | 'book';
}

export const SITE_NAME_DEFAULT = 'Book Marketing Hub';
export const SITE_DESCRIPTION_DEFAULT =
  'Nền tảng tiếp thị và giới thiệu sách chất lượng cao, trải nghiệm 3D sống động và đánh giá chuyên sâu.';

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (process.env.NODE_ENV === 'production') {
    // Fail loudly rather than silently emitting localhost canonical/OG/JSON-LD URLs.
    // NEXT_PUBLIC_* is inlined at build time, so this surfaces during `next build`.
    throw new Error(
      'NEXT_PUBLIC_SITE_URL chưa được cấu hình — đặt biến này trước khi `npm run build` để canonical/OG/JSON-LD không trỏ sai.',
    );
  }
  return 'http://localhost:3000';
}

export function constructMetadata({
  title,
  description = SITE_DESCRIPTION_DEFAULT,
  canonicalPath = '',
  image = '/placeholders/default-og.svg',
  type = 'website',
}: MetadataOptions = {}): Metadata {
  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
  const fullTitle = title ? `${title} | ${SITE_NAME_DEFAULT}` : `${SITE_NAME_DEFAULT} | Tinh Hoa Tri Thức Chọn Lọc`;
  const imageUrl = image.startsWith('http') ? image : `${siteUrl}${image.startsWith('/') ? image : `/${image}`}`;

  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME_DEFAULT,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title || SITE_NAME_DEFAULT,
        },
      ],
      locale: 'vi_VN',
      type: type === 'book' ? 'website' : type,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [imageUrl],
    },
  };
}

// Safe for <script type="application/ld+json">: prevents `</script>` breakout from DB-sourced strings.
const JSON_LD_ESCAPES: Record<string, string> = {
  '<': '\\u003c',
  '>': '\\u003e',
  '&': '\\u0026',
  '\u2028': '\\u2028',
  '\u2029': '\\u2029',
};

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (ch) => JSON_LD_ESCAPES[ch]);
}

export function generateWebSiteSchema() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME_DEFAULT,
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/sach?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function generateOrganizationSchema(contactEmail?: string, facebookUrl?: string) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME_DEFAULT,
    url: siteUrl,
    logo: `${siteUrl}/placeholders/default-og.svg`,
    email: contactEmail || 'contact@bookmarketing.vn',
    sameAs: facebookUrl ? [facebookUrl] : [],
  };
}

export interface BookSchemaInput {
  title: string;
  author: string;
  slug: string;
  coverImage: string;
  isbn?: string | null;
  publisher?: string | null;
  publishedAt?: string | Date | null;
  shortDescription: string;
}

export function generateBookSchema(book: BookSchemaInput) {
  const siteUrl = getSiteUrl();
  const imageUrl = book.coverImage.startsWith('http')
    ? book.coverImage
    : `${siteUrl}${book.coverImage}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    author: {
      '@type': 'Person',
      name: book.author,
    },
    image: imageUrl,
    url: `${siteUrl}/sach/${book.slug}`,
    description: book.shortDescription,
    inLanguage: 'vi',
    ...(book.isbn ? { isbn: book.isbn } : {}),
    ...(book.publisher ? { publisher: { '@type': 'Organization', name: book.publisher } } : {}),
    ...(book.publishedAt ? { datePublished: new Date(book.publishedAt).toISOString() } : {}),
  };
}

export interface ArticleSchemaInput {
  title: string;
  slug: string;
  thumbnail: string;
  excerpt?: string | null;
  authorName: string;
  publishedAt?: string | Date | null;
}

export function generateArticleSchema(article: ArticleSchemaInput) {
  const siteUrl = getSiteUrl();
  const imageUrl = article.thumbnail.startsWith('http')
    ? article.thumbnail
    : `${siteUrl}${article.thumbnail}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    image: imageUrl,
    url: `${siteUrl}/blog/${article.slug}`,
    description: article.excerpt || article.title,
    inLanguage: 'vi',
    author: {
      '@type': 'Person',
      name: article.authorName,
    },
    datePublished: article.publishedAt
      ? new Date(article.publishedAt).toISOString()
      : undefined,
  };
}

export function generateBreadcrumbSchema(items: { name: string; path: string }[]) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${siteUrl}${item.path}`,
    })),
  };
}
