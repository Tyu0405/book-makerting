import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';
import { apiGet } from '@/lib/api';

interface BookItem {
  slug: string;
  updatedAt?: string;
}

interface ArticleItem {
  slug: string;
  updatedAt?: string;
}

interface CategoryItem {
  slug: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  // Static routes
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${siteUrl}/sach`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${siteUrl}/gioi-thieu`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${siteUrl}/lien-he`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${siteUrl}/chinh-sach-bao-mat`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];

  // Dynamic books
  const booksRes = await apiGet<{ items: BookItem[] }>('/books?pageSize=50', {
    tags: ['books'],
  });
  const bookRoutes: MetadataRoute.Sitemap = (booksRes?.items || []).map((b) => ({
    url: `${siteUrl}/sach/${b.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Dynamic categories
  const categories = await apiGet<CategoryItem[]>('/categories', {
    tags: ['categories'],
  });
  const categoryRoutes: MetadataRoute.Sitemap = (categories || []).map((c) => ({
    url: `${siteUrl}/danh-muc/${c.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  // Dynamic articles
  const articlesRes = await apiGet<{ items: ArticleItem[] }>('/articles?pageSize=50', {
    tags: ['articles'],
  });
  const articleRoutes: MetadataRoute.Sitemap = (articlesRes?.items || []).map((a) => ({
    url: `${siteUrl}/blog/${a.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...bookRoutes, ...categoryRoutes, ...articleRoutes];
}
