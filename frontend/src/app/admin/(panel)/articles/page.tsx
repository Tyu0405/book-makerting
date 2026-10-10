'use client';

import * as React from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  ExternalLink,
  Loader2,
  AlertCircle,
  FileText,
} from 'lucide-react';

interface ArticleItem {
  id: number;
  title: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  publishedAt?: string;
  author?: {
    id: string;
    fullName: string;
  };
  book?: {
    id: number;
    title: string;
  };
  createdAt: string;
}

interface ArticlesResponse {
  data?: ArticleItem[];
  items?: ArticleItem[];
  total?: number;
  page?: number;
  pageSize?: number;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export default function AdminArticlesListPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [status, setStatus] = React.useState<string>('');
  const [page, setPage] = React.useState(1);

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  const { data, isLoading, error } = useQuery<ArticlesResponse>({
    queryKey: ['admin-articles', debouncedSearch, status, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (status) params.set('status', status);

      const res = await fetch(`/api/admin/articles?${params.toString()}`);
      if (!res.ok) throw new Error('Không thể tải danh sách bài viết');
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/articles/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json() as { message?: string };
        throw new Error(err.message || 'Xóa bài viết thất bại');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-articles'] });
    },
  });

  const handleDelete = (id: number, title: string) => {
    if (confirm(`Bạn có chắc muốn xóa bài viết "${title}"?`)) {
      deleteMutation.mutate(id);
    }
  };

  const articles = data?.data || data?.items || [];
  const totalPages = data?.meta?.totalPages || Math.ceil((data?.total || 0) / 10) || 1;
  const currentPage = data?.meta?.page || data?.page || page;
  const totalArticles = data?.meta?.total ?? data?.total ?? 0;

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            Bài Viết &amp; Đánh Giá
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Quản lý nội dung blog, bài review sách và các chiến dịch content marketing.
          </p>
        </div>

        <Link
          href="/admin/articles/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Bài Viết</span>
        </Link>
      </div>

      {deleteMutation.isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{deleteMutation.error.message}</span>
        </div>
      )}

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề bài viết..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#B8892E]"
          />
        </div>

        <div className="w-full sm:w-48">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#B8892E]"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="PUBLISHED">Đã xuất bản (PUBLISHED)</option>
            <option value="DRAFT">Bản nháp (DRAFT)</option>
            <option value="ARCHIVED">Lưu trữ (ARCHIVED)</option>
          </select>
        </div>
      </div>

      {/* Table Content */}
      <div className="rounded-3xl bg-surface border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
            <p className="text-xs text-foreground/60">Đang tải danh sách bài viết...</p>
          </div>
        ) : error || !data ? (
          <div className="p-8 text-center text-red-500 text-xs">
            Lỗi khi tải danh sách bài viết.
          </div>
        ) : articles.length === 0 ? (
          <div className="p-12 text-center text-foreground/50 text-xs">
            Không tìm thấy bài viết nào.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-surface-muted text-foreground/60 border-b border-border/40 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Tiêu Đề</th>
                  <th className="py-3.5 px-4">Sách Liên Kết</th>
                  <th className="py-3.5 px-4">Tác Giả</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4">Ngày Đăng</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {articles.map((art) => (
                  <tr key={art.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 font-semibold text-foreground max-w-sm">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#B8892E] shrink-0" />
                        <span className="line-clamp-1">{art.title}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-foreground/70">
                      {art.book?.title ? (
                        <span className="line-clamp-1 max-w-xs">{art.book.title}</span>
                      ) : (
                        <span className="text-foreground/40 italic">Không gắn sách</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-foreground/80">
                      {art.author?.fullName || '---'}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          art.status === 'PUBLISHED'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : art.status === 'DRAFT'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                            : 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border border-zinc-500/30'
                        }`}
                      >
                        {art.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-foreground/60 font-mono text-[11px]">
                      {art.publishedAt
                        ? new Date(art.publishedAt).toLocaleDateString('vi-VN')
                        : 'Chưa đăng'}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {art.status === 'PUBLISHED' && (
                          <Link
                            href={`/blog/${art.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg text-foreground/60 hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
                            title="Xem trang công khai"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/articles/${art.id}`}
                          className="p-1.5 rounded-lg text-[#B8892E] hover:bg-[#B8892E]/10"
                          title="Chỉnh sửa bài viết"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(art.id, art.title)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                          title="Xóa bài viết"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-border/40 flex items-center justify-between text-xs text-foreground/60">
            <span>
              Trang {currentPage} / {totalPages} (Tổng cộng {totalArticles} bài viết)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="px-3 py-1.5 rounded-lg border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-40"
              >
                Trước
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
