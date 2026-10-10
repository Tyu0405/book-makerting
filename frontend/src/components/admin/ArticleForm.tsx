'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Save,
  Send,
  Loader2,
  AlertCircle,
  Eye,
  Info,
  Search,
} from 'lucide-react';
import { TipTapEditor } from '@/components/admin/TipTapEditor';
import { MediaUploader } from '@/components/admin/MediaUploader';

interface BookOption {
  id: number;
  title: string;
}

interface ArticleFormProps {
  articleId?: string;
}

export function ArticleForm({ articleId }: ArticleFormProps) {
  const router = useRouter();
  const isEdit = !!articleId;

  const [activeTab, setActiveTab] = React.useState<'info' | 'content' | 'seo'>('info');
  const [title, setTitle] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [bookId, setBookId] = React.useState<number | ''>('');
  const [thumbnail, setThumbnail] = React.useState('');
  const [content, setContent] = React.useState('<p></p>');
  const [metaTitle, setMetaTitle] = React.useState('');
  const [metaDescription, setMetaDescription] = React.useState('');
  const [books, setBooks] = React.useState<BookOption[]>([]);

  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Load books for optional association
  React.useEffect(() => {
    fetch('/api/books?limit=100')
      .then((res) => res.json())
      .then((json: { data?: BookOption[] }) => {
        if (json.data) setBooks(json.data);
      })
      .catch(() => {});
  }, []);

  // Fetch article if editing
  const { isLoading: fetchingDetail } = useQuery({
    queryKey: ['admin-article-detail', articleId],
    queryFn: async () => {
      const res = await fetch(`/api/admin/articles/${articleId}`);
      if (!res.ok) throw new Error('Không thể tải bài viết');
      const data = await res.json();
      setTitle(data.title || '');
      setSlug(data.slug || '');
      setBookId(data.bookId ?? '');
      setThumbnail(data.thumbnail || '');
      setContent(data.content || '<p></p>');
      setMetaTitle(data.metaTitle || '');
      setMetaDescription(data.metaDescription || '');
      return data;
    },
    enabled: isEdit,
  });

  const handleSave = async (status: 'DRAFT' | 'PUBLISHED') => {
    setError(null);
    if (!title.trim()) {
      setActiveTab('info');
      setError('Vui lòng nhập tiêu đề bài viết');
      return;
    }

    setSaving(true);
    const payload = {
      title,
      slug: slug.trim() ? slug.trim() : undefined,
      bookId: bookId === '' ? undefined : Number(bookId),
      thumbnail: thumbnail.trim() ? thumbnail.trim() : undefined,
      content,
      status,
      metaTitle: metaTitle.trim() ? metaTitle.trim() : undefined,
      metaDescription: metaDescription.trim() ? metaDescription.trim() : undefined,
    };

    try {
      const url = isEdit ? `/api/admin/articles/${articleId}` : '/api/admin/articles';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json() as { message?: string };
      if (!res.ok) {
        throw new Error(data.message || 'Lưu bài viết thất bại');
      }

      router.push('/admin/articles');
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Đã có lỗi xảy ra';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (isEdit && fetchingDetail) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#C4103B]" />
        <p className="text-xs text-foreground/60">Đang tải bài viết...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-6">
        <div>
          <h1 className="font-serif font-bold text-2xl md:text-3xl text-foreground">
            {isEdit ? `Chỉnh Sửa: ${title || 'Bài viết'}` : 'Thêm Bài Viết Mới'}
          </h1>
          <p className="text-xs text-foreground/60 mt-1">
            Soạn thảo bài đánh giá hoặc chia sẻ kiến thức để tăng tương tác và chuyển đổi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('DRAFT')}
            className="px-5 py-2.5 rounded-xl border border-border/60 hover:bg-black/5 dark:hover:bg-white/5 text-foreground text-xs font-semibold transition-all flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-[#C4103B]" />
            <span>Lưu Nháp</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('PUBLISHED')}
            className="px-5 py-2.5 rounded-xl bg-[#C4103B] hover:bg-[#a50d31] text-white text-xs font-semibold transition-all shadow-md flex items-center gap-1.5 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>Xuất Bản Ngay</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-border/40 gap-2 overflow-x-auto">
        {[
          { key: 'info', label: '1. Thông tin chung', icon: Info },
          { key: 'content', label: '2. Nội dung bài viết', icon: Eye },
          { key: 'seo', label: '3. Cấu hình SEO', icon: Search },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                isActive
                  ? 'border-[#C4103B] text-[#C4103B]'
                  : 'border-transparent text-foreground/60 hover:text-foreground'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: INFO */}
      {activeTab === 'info' && (
        <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Tiêu đề bài viết <span className="text-[#C4103B]">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Top 5 Cuốn Sách Phát Triển Bản Thân Nên Đọc..."
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Đường dẫn tĩnh (Slug - để trống sẽ tự sinh)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="top-5-cuon-sach-phat-trien-ban-than"
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Liên kết với sách (Tùy chọn)
              </label>
              <select
                value={bookId}
                onChange={(e) =>
                  setBookId(e.target.value === '' ? '' : Number(e.target.value))
                }
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              >
                <option value="">-- Không gắn kèm sách --</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-3 border-t border-border/40 pt-6">
            <label className="block text-xs font-semibold text-foreground/80">
              Ảnh đại diện bài viết (Thumbnail)
            </label>
            <MediaUploader
              folder="articles"
              value={thumbnail}
              onChange={(url) => setThumbnail(url)}
              label="Tải lên ảnh bài viết (16:9 khuyên dùng)"
            />
          </div>
        </div>
      )}

      {/* TAB 2: CONTENT */}
      {activeTab === 'content' && (
        <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif font-bold text-lg text-foreground">
              Soạn Thảo Bài Viết
            </h3>
            <p className="text-xs text-foreground/60 mt-1">
              Hỗ trợ đầy đủ các định dạng, trích dẫn, hình ảnh và tiêu đề H2/H3 để tự sinh mục lục.
            </p>
          </div>

          <TipTapEditor value={content} onChange={(html) => setContent(html)} />
        </div>
      )}

      {/* TAB 3: SEO */}
      {activeTab === 'seo' && (
        <div className="p-6 md:p-8 rounded-3xl bg-surface border border-border/50 shadow-sm space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Tiêu đề SEO (Meta Title)
              </label>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Tiêu đề hiển thị trên thanh tìm kiếm..."
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground/80 mb-1.5">
                Mô tả SEO (Meta Description)
              </label>
              <textarea
                rows={3}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Tóm tắt ngắn gọn bài viết để thu hút click từ Google..."
                className="w-full px-4 py-2.5 rounded-xl bg-surface-muted border border-border/60 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-[#C4103B] resize-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
