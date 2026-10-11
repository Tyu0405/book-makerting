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
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';

interface BookItem {
  id: number;
  title: string;
  slug: string;
  author: string;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  isFeatured: boolean;
  coverImage: string;
  category?: {
    id: number;
    name: string;
  };
  clicksCount?: number;
  createdAt: string;
}

interface BooksResponse {
  data?: BookItem[];
  items?: BookItem[];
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

export default function AdminBooksListPage() {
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

  const { data, isLoading, error } = useQuery<BooksResponse>({
    queryKey: ['admin-books', debouncedSearch, status, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '10',
      });
      if (debouncedSearch) params.set('q', debouncedSearch);
      if (status) params.set('status', status);

      const res = await fetch(`/api/admin/books?${params.toString()}`);
      if (!res.ok) throw new Error('Không thể tải danh sách sách');
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/books/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json() as { message?: string };
        throw new Error(err.message || 'Xóa sách thất bại');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-books'] });
    },
  });

  const handleDelete = (id: number, title: string) => {
    if (
      confirm(
        `Bạn có chắc chắn muốn xóa cuốn sách "${title}"?\n\nToàn bộ link affiliate, ảnh xem trước và số liệu click của sách này sẽ bị xoá theo.\nNếu chỉ muốn tạm ẩn mà vẫn giữ số liệu, hãy dùng nút Ẩn thay vì xoá.`,
      )
    ) {
      deleteMutation.mutate(id);
    }
  };

  // Ẩn/hiện sách: ẩn = chuyển sang ARCHIVED, sách biến khỏi trang công khai
  // nhưng toàn bộ dữ liệu và số liệu click vẫn được giữ.
  const visibilityMutation = useMutation({
    mutationFn: async ({ id, next }: { id: number; next: 'ARCHIVED' | 'PUBLISHED' }) => {
      const res = await fetch(`/api/admin/books/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { message?: string | string[] };
        throw new Error(
          (Array.isArray(err.message) ? err.message.join(', ') : err.message) ||
            'Không đổi được trạng thái ẩn/hiện',
        );
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-books'] });
    },
  });

  const handleVisibility = (book: BookItem) => {
    const hiding = book.status !== 'ARCHIVED';
    if (
      hiding &&
      !confirm(
        `Ẩn cuốn sách "${book.title}" khỏi trang công khai?\nSách và số liệu click vẫn được giữ nguyên.`,
      )
    ) {
      return;
    }
    visibilityMutation.mutate({ id: book.id, next: hiding ? 'ARCHIVED' : 'PUBLISHED' });
  };

  const books = data?.data || data?.items || [];
  const totalPages = data?.meta?.totalPages || Math.ceil((data?.total || 0) / 10) || 1;
  const currentPage = data?.meta?.page || data?.page || page;
  const totalBooks = data?.meta?.total ?? data?.total ?? 0;

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            Quản Lý Sách
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Danh sách tất cả ấn phẩm trên sàn, quản lý link mua affiliate và tình trạng xuất bản.
          </p>
        </div>

        <Link
          href="/admin/books/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Sách Mới</span>
        </Link>
      </div>

      {(deleteMutation.isError || visibilityMutation.isError) && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            {deleteMutation.error?.message ?? visibilityMutation.error?.message}
          </span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên sách hoặc tác giả..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
          />
        </div>

        <div className="w-full sm:w-48">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-surface border border-border/60 text-foreground text-xs focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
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
            <p className="text-xs text-foreground/60">Đang tải danh sách sách...</p>
          </div>
        ) : error || !data ? (
          <div className="p-8 text-center text-red-500 text-xs">
            Lỗi khi tải dữ liệu sách.
          </div>
        ) : books.length === 0 ? (
          <div className="p-12 text-center text-foreground/50 text-xs">
            Không tìm thấy cuốn sách nào phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-surface-muted text-foreground/60 border-b border-border/40 uppercase tracking-wider font-semibold text-[10px]">
                <tr>
                  <th className="py-3.5 px-4">Bìa</th>
                  <th className="py-3.5 px-4">Tựa Sách &amp; Tác Giả</th>
                  <th className="py-3.5 px-4">Danh Mục</th>
                  <th className="py-3.5 px-4">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-center">Nổi Bật</th>
                  <th className="py-3.5 px-4 text-center">Clicks</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {books.map((book) => (
                  <tr key={book.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-10 h-14 rounded-lg overflow-hidden bg-surface-muted border border-border/40 relative">
                        {book.coverImage ? (
                          <img
                            src={book.coverImage}
                            alt={book.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[9px] text-foreground/40">
                            No img
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-foreground text-sm line-clamp-1">
                        {book.title}
                      </p>
                      <p className="text-foreground/60 text-[11px] line-clamp-1 mt-0.5">
                        {book.author}
                      </p>
                    </td>

                    <td className="py-3 px-4 text-foreground/80 font-medium">
                      {book.category?.name || '---'}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          book.status === 'PUBLISHED'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            : book.status === 'DRAFT'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                            : 'bg-zinc-500/15 text-zinc-600 dark:text-zinc-400 border border-zinc-500/30'
                        }`}
                      >
                        {book.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {book.isFeatured ? (
                        <Sparkles className="w-4 h-4 text-[#C4103B] inline-block" />
                      ) : (
                        <span className="text-foreground/30">-</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center font-mono font-bold text-foreground">
                      {book.clicksCount ?? 0}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {book.status === 'PUBLISHED' && (
                          <Link
                            href={`/sach/${book.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg text-foreground/60 hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
                            title="Xem trang công khai"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => handleVisibility(book)}
                          disabled={visibilityMutation.isPending}
                          className={`p-1.5 rounded-lg disabled:opacity-40 ${
                            book.status === 'ARCHIVED'
                              ? 'text-emerald-600 hover:bg-emerald-500/10'
                              : 'text-foreground/60 hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                          title={
                            book.status === 'ARCHIVED'
                              ? 'Hiện lại trên trang công khai'
                              : 'Ẩn khỏi trang công khai (giữ nguyên số liệu)'
                          }
                        >
                          {book.status === 'ARCHIVED' ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </button>
                        <Link
                          href={`/admin/books/${book.id}`}
                          className="p-1.5 rounded-lg text-[#C4103B] hover:bg-[#C4103B]/10"
                          title="Chỉnh sửa"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(book.id, book.title)}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                          title="Xóa sách"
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
              Trang {currentPage} / {totalPages} (Tổng cộng {totalBooks} cuốn)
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
